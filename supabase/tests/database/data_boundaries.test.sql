-- Data boundaries for confidentiality: an anonymous visitor reads nothing, an
-- outsider reads nothing from another workspace, a guest can only read, keys
-- stay per user, rotation refuses outsiders, sealed columns refuse plaintext,
-- and an invite cannot raise a role.

begin;

create extension if not exists pgtap with schema extensions;

select plan(13);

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

insert into public.workspace_members (workspace_id, user_id, role, email) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner', 'owner-a@rls.test'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner', 'owner-b@rls.test'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'member', 'member-c@rls.test'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 'guest', 'guest-d@rls.test');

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
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'NNNNNNNNNNNNNNNN'));

insert into public.workspace_members (workspace_id, role, email, invite_token) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'member', 'member-c@rls.test',
   'dddddddd-dddd-4ddd-8ddd-dddddddddddd');

-- 1. No session at all.
set local role anon;

select is((
  (select count(*) from public.pages)
  + (select count(*) from public.page_content)
  + (select count(*) from public.ydocs)
  + (select count(*) from public.cards)
  + (select count(*) from public.columns)
  + (select count(*) from public.tags)
  + (select count(*) from public.comments)
  + (select count(*) from public.notifications)
  + (select count(*) from public.workspace_keys)
  + (select count(*) from public.workspace_members)
  + (select count(*) from public.workspaces)
  + (select count(*) from public.profiles)
  + (select count(*) from public.activity_logs)
)::int, 0, 'anonymous visitor reads zero rows from every app table');

select throws_ok(
  $q$insert into public.pages (workspace_id, kind, title_ciphertext)
     values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
             'v3.a0000000-0000-4000-8000-00000000000a.CCCCCCCCCCCCCCCC.AAAAAAAAAAAAAAAAAAAAAAAA')$q$,
  '42501',
  null,
  'anonymous visitor cannot create a page'
);

-- 2. Owner of workspace A only.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select is((
  (select count(*) from public.pages
    where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')
  + (select count(*) from public.page_content
      where page_id = 'b0000002-0000-4000-8000-000000000002')
  + (select count(*) from public.ydocs
      where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')
  + (select count(*) from public.workspace_keys
      where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')
  + (select count(*) from public.workspace_members
      where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')
  + (select count(*) from public.notifications
      where user_id = '22222222-2222-2222-2222-222222222222')
)::int, 0, 'outsider reads zero rows across every workspace B table');

select throws_ok(
  $q$select public.rotation_batch('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '', 5)$q$,
  'P0001',
  null,
  'outsider cannot read a key rotation batch'
);

-- 3. Guest in workspace A.
select set_config(
  'request.jwt.claims',
  '{"sub":"44444444-4444-4444-4444-444444444444","role":"authenticated"}',
  true
);

select is(
  (select count(*)::int from public.pages
    where workspace_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  1,
  'guest reads the pages of their workspace'
);

select throws_ok(
  $q$insert into public.pages (workspace_id, kind, title_ciphertext)
     values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
             'v3.a0000000-0000-4000-8000-00000000000a.CCCCCCCCCCCCCCCC.AAAAAAAAAAAAAAAAAAAAAAAA')$q$,
  '42501',
  null,
  'guest cannot create a page'
);

with removed as (
  delete from public.pages
   where id = 'a0000001-0000-4000-8000-000000000001'
  returning 1
)
select is((select count(*)::int from removed), 0,
          'guest cannot delete a page');

-- 4. Plain member in workspace A.
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}',
  true
);

select throws_ok(
  $q$insert into public.workspace_keys (workspace_id, user_id, key_id, wrapped_key)
     values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
             '44444444-4444-4444-4444-444444444444',
             'a0000000-0000-4000-8000-00000000000a', '{}'::jsonb)$q$,
  '42501',
  null,
  'member cannot store a wrapped key for another user'
);

-- 5. Accepting an invite must not raise the role.
select is(
  public.accept_invite('dddddddd-dddd-4ddd-8ddd-dddddddddddd'),
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid,
  'invited member joins workspace B'
);

select is(
  (select role from public.workspace_members
    where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
      and email = 'member-c@rls.test'),
  'member',
  'invite keeps the role it was created with'
);

-- 6. Sealed columns, checked in the catalogue and by a real write.
reset role;

select is((
  select count(*)::int
  from (values ('page_content'), ('pages'), ('ydocs'), ('cards'), ('comments'),
               ('notifications'), ('tags'), ('columns'), ('workspaces'))
       as t(tbl)
  where not exists (
    select 1
      from pg_constraint c
      join pg_class r on r.oid = c.conrelid
      join pg_namespace n on n.oid = r.relnamespace
     where n.nspname = 'public'
       and r.relname = t.tbl
       and c.contype = 'c'
       and pg_get_constraintdef(c.oid) like '%is_v3_sealed%'
  )
), 0, 'every protected table carries an is_v3_sealed check');

select throws_ok(
  $q$insert into public.ydocs (workspace_id, entity_type, entity_id, state)
     values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'table',
             'a0000001-0000-4000-8000-000000000001', 'plain text')$q$,
  'P0001',
  null,
  'ydocs rejects a state that is not sealed'
);

select throws_ok(
  $q$insert into public.notifications
       (user_id, type, workspace_id, entity_type, entity_id, title_ciphertext)
     values ('11111111-1111-1111-1111-111111111111', 'comment',
             'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'page',
             'a0000001-0000-4000-8000-000000000001', 'plain text')$q$,
  'P0001',
  null,
  'notifications reject a title that is not sealed'
);

select * from finish();

rollback;
