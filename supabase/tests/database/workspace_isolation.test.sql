-- Workspace isolation: the helpers that every RLS policy calls must answer for
-- the caller, not for the table.
-- Regression guard for 20261214120000_fix_workspace_helper_shadowing.sql.

begin;

create extension if not exists pgtap with schema extensions;

select plan(12);

create function pg_temp.sealed(p_key uuid, p_iv text) returns text
language sql immutable as $$
  select 'v3.' || p_key || '.' || p_iv || '.' || repeat('A', 24)
$$;

insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   confirmation_token, recovery_token, email_change_token_new, email_change,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
   is_sso_user, is_anonymous)
values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111',
   'authenticated', 'authenticated', 'member-a@rls.test',
   crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222',
   'authenticated', 'authenticated', 'member-b@rls.test',
   crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false);

insert into public.workspaces (id, owner_id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222'),
  -- Owned by A, no membership yet: the workspace bootstrap sequence.
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '11111111-1111-1111-1111-111111111111');

insert into public.workspace_members (workspace_id, user_id, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');

insert into public.content_keys (id, workspace_id, status) values
  ('a0000000-0000-4000-8000-00000000000a', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'active'),
  ('b0000000-0000-4000-8000-00000000000b', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'active');

insert into public.crypto_nonces (key_scope, key_id, iv) values
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'EEEEEEEEEEEEEEEE'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'GGGGGGGGGGGGGGGG'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'DDDDDDDDDDDDDDDD'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'FFFFFFFFFFFFFFFF');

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

-- Act as the owner of workspace A only.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select is(
  public.is_workspace_member('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
                             '11111111-1111-1111-1111-111111111111'),
  true,
  'is_workspace_member: member is recognised in their own workspace'
);

select is(
  public.is_workspace_member('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                             '11111111-1111-1111-1111-111111111111'),
  false,
  'is_workspace_member: outsider is rejected'
);

select is(
  public.is_workspace_member('00000000-0000-4000-8000-00000000dead',
                             '11111111-1111-1111-1111-111111111111'),
  false,
  'is_workspace_member: unknown workspace is rejected'
);

select is(
  public.get_user_role('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
                       '11111111-1111-1111-1111-111111111111'),
  'owner',
  'get_user_role: role of a member'
);

select is(
  public.get_user_role('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                       '11111111-1111-1111-1111-111111111111'),
  null,
  'get_user_role: no role outside the workspace'
);

select is(
  public.is_workspace_owner_or_admin('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
                                      '11111111-1111-1111-1111-111111111111'),
  true,
  'is_workspace_owner_or_admin: owner is recognised in their own workspace'
);

select is(
  public.is_workspace_owner_or_admin('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                                      '11111111-1111-1111-1111-111111111111'),
  false,
  'is_workspace_owner_or_admin: outsider is rejected'
);

with changed as (
  update public.page_content
     set ciphertext = pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'GGGGGGGGGGGGGGGG')
   where page_id = 'b0000002-0000-4000-8000-000000000002'
  returning 1
)
select is((select count(*)::int from changed), 0,
          'member cannot update another workspace page content');

select throws_ok(
  $q$insert into public.pages (id, workspace_id, kind, title_ciphertext)
     values ('b0000003-0000-4000-8000-000000000003',
             'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'markdown',
             'v3.b0000000-0000-4000-8000-00000000000b.DDDDDDDDDDDDDDDD.AAAAAAAAAAAAAAAAAAAAAAAA')$q$,
  '42501',
  null,
  'member cannot insert a page into another workspace'
);

with removed as (
  delete from public.pages
   where id = 'b0000002-0000-4000-8000-000000000002'
  returning 1
)
select is((select count(*)::int from removed), 0,
          'member cannot delete another workspace page');

select throws_ok(
  $q$insert into public.workspace_members (workspace_id, user_id, role)
     values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
             '11111111-1111-1111-1111-111111111111', 'owner')$q$,
  '42501',
  null,
  'outsider cannot add themselves to another workspace'
);

select lives_ok(
  $q$insert into public.workspace_members (workspace_id, user_id, role)
     values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc',
             '11111111-1111-1111-1111-111111111111', 'owner')$q$,
  'owner can add themselves to the workspace they just created'
);

select * from finish();

rollback;
