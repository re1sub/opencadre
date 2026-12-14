-- A member of workspace A must not read workspace B's page content.
-- Policy under test: "Page content: members read" (20260910132550_remote_schema.sql:1050).

begin;

create extension if not exists pgtap with schema extensions;

select plan(2);

-- A v3 envelope that satisfies is_v3_sealed() and the 1.4 MB cap. The bytes
-- are fake: the database only validates the shape and the key/nonce scope.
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

-- Name is null during bootstrap (see 20261122000000_e2ee_core.sql:253).
insert into public.workspaces (id, owner_id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222');

insert into public.workspace_members (workspace_id, user_id, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');

insert into public.content_keys (id, workspace_id, status) values
  ('a0000000-0000-4000-8000-00000000000a', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'active'),
  ('b0000000-0000-4000-8000-00000000000b', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'active');

-- Every sealed value needs a reserved nonce.
insert into public.crypto_nonces (key_scope, key_id, iv) values
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'AAAAAAAAAAAAAAAA'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'EEEEEEEEEEEEEEEE'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'BBBBBBBBBBBBBBBB'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'DDDDDDDDDDDDDDDD'),
  ('workspace', 'b0000000-0000-4000-8000-00000000000b', 'FFFFFFFFFFFFFFFF');

update public.workspaces
   set name_ciphertext = pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'AAAAAAAAAAAAAAAA')
 where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

update public.workspaces
   set name_ciphertext = pg_temp.sealed('b0000000-0000-4000-8000-00000000000b', 'BBBBBBBBBBBBBBBB')
 where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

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

-- Act as the member of workspace A only.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select is(
  (select count(*)::int from public.page_content
    where page_id = 'a0000001-0000-4000-8000-000000000001'),
  1,
  'member reads page content in their own workspace'
);

select is(
  (select count(*)::int from public.page_content
    where page_id = 'b0000002-0000-4000-8000-000000000002'),
  0,
  'member cannot read another workspace page content'
);

select * from finish();

rollback;
