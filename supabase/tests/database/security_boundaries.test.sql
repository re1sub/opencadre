-- Privacy boundaries: what an anonymous visitor, an outsider, a guest and a
-- plain member must not reach.

begin;

create extension if not exists pgtap with schema extensions;

select plan(10);

create function pg_temp.sealed(p_key uuid, p_iv text) returns text
language sql immutable as $$
  select 'v3.' || p_key || '.' || p_iv || '.' || repeat('A', 24)
$$;

insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   confirmation_token, recovery_token, email_change_token_new, email_change,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
   is_sso_user, is_anonymous)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
  u.email, crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false
from (values
  ('11111111-1111-1111-1111-111111111111'::uuid, 'owner-a@rls.test'),
  ('22222222-2222-2222-2222-222222222222'::uuid, 'owner-b@rls.test'),
  ('33333333-3333-3333-3333-333333333333'::uuid, 'member-c@rls.test'),
  ('44444444-4444-4444-4444-444444444444'::uuid, 'guest-d@rls.test')
) as u(id, email);

insert into public.workspaces (id, owner_id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222');

insert into public.workspace_members (workspace_id, user_id, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'member'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 'guest');

insert into public.content_keys (id, workspace_id, status) values
  ('a0000000-0000-4000-8000-00000000000a', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'active'),
  ('b0000000-0000-4000-8000-00000000000b', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'active');

insert into public.crypto_nonces (key_scope, key_id, iv) values
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'EEEEEEEEEEEEEEEE'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'MMMMMMMMMMMMMMMM'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'NNNNNNNNNNNNNNNN'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'DDDDDDDDDDDDDDDD'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'FFFFFFFFFFFFFFFF'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'QQQQQQQQQQQQQQQQ'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'RRRRRRRRRRRRRRRR');

insert into public.pages (id, workspace_id, kind, title_ciphertext) values
  ('a0000001-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC')),
  ('b0000002-0000-4000-8000-000000000002', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'markdown',
   pg_temp.sealed('b0000000-0000-4000-8000-00000000000b', 'DDDDDDDDDDDDDDDD'));

insert into public.page_content (page_id, ciphertext) values
  ('a0000001-0000-4000-8000-000000000001',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'EEEEEEEEEEEEEEEE')),
  ('b0000002-0000-4000-8000-000000000002',
   pg_temp.sealed('b0000000-0000-4000-8000-00000000000b', 'FFFFFFFFFFFFFFFF'));

insert into public.ydocs (workspace_id, entity_type, entity_id, state) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
   'a0000001-0000-4000-8000-000000000001',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'MMMMMMMMMMMMMMMM')),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'markdown',
   'b0000002-0000-4000-8000-000000000002',
   pg_temp.sealed('b0000000-0000-4000-8000-00000000000b', 'QQQQQQQQQQQQQQQQ'));

insert into public.workspace_keys (workspace_id, user_id, key_id, wrapped_key) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111',
   'a0000000-0000-4000-8000-00000000000a', '{}'::jsonb),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222',
   'b0000000-0000-4000-8000-00000000000b', '{}'::jsonb);

insert into public.notifications
  (user_id, type, workspace_id, entity_type, entity_id, title_ciphertext)
values
  ('11111111-1111-1111-1111-111111111111', 'mention',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'page',
   'a0000001-0000-4000-8000-000000000001',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'NNNNNNNNNNNNNNNN')),
  ('22222222-2222-2222-2222-222222222222', 'mention',
   'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'page',
   'b0000002-0000-4000-8000-000000000002',
   pg_temp.sealed('b0000000-0000-4000-8000-00000000000b', 'RRRRRRRRRRRRRRRR'));

-- No session at all.
set local role anon;

select is((select count(*)::int from public.page_content), 0,
          'anonymous visitor cannot read page content');

select is((select count(*)::int from public.ydocs), 0,
          'anonymous visitor cannot read collaborative documents');

-- Owner of workspace A only.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select is((select count(*)::int from public.pages
            where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'), 0,
          'outsider cannot read another workspace pages');

select is((select count(*)::int from public.ydocs
            where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'), 0,
          'outsider cannot read another workspace collaborative documents');

select is((select count(*)::int from public.workspace_keys
            where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'), 0,
          'outsider cannot read another workspace wrapped keys');

select is((select count(*)::int from public.workspace_members
            where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'), 0,
          'outsider cannot read another workspace members and their emails');

select is((select count(*)::int from public.notifications
            where user_id = '22222222-2222-2222-2222-222222222222'), 0,
          'user cannot read another user notifications');

-- Guest in workspace A.
select set_config(
  'request.jwt.claims',
  '{"sub":"44444444-4444-4444-4444-444444444444","role":"authenticated"}',
  true
);

select throws_ok(
  $q$insert into public.pages (id, workspace_id, kind, title_ciphertext)
     values ('a0000004-0000-4000-8000-000000000004',
             'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
             'v3.a0000000-0000-4000-8000-00000000000a.CCCCCCCCCCCCCCCC.AAAAAAAAAAAAAAAAAAAAAAAA')$q$,
  '42501',
  null,
  'guest cannot create a page'
);

-- Plain member in workspace A.
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}',
  true
);

select is((select count(*)::int from public.ydocs
            where workspace_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 1,
          'member reads the collaborative documents of their own workspace');

with removed as (
  delete from public.workspace_members
   where workspace_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
     and user_id = '44444444-4444-4444-4444-444444444444'
  returning 1
)
select is((select count(*)::int from removed), 0,
          'member cannot remove another member');

select * from finish();

rollback;
