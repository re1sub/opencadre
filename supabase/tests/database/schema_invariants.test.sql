-- Schema invariants that no Playwright test can see: sign-up plumbing,
-- sealed-content enforcement, nonce and key scope, version bump, cascade.

begin;

create extension if not exists pgtap with schema extensions;

select plan(6);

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
   'authenticated', 'authenticated', 'invariants-a@rls.test',
   crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222',
   'authenticated', 'authenticated', 'invariants-b@rls.test',
   crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false);

select is(
  (select count(*)::int from public.profiles
    where id = '11111111-1111-1111-1111-111111111111'),
  1,
  'on_auth_user_created creates the profile row'
);

insert into public.workspaces (id, owner_id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222');

insert into public.content_keys (id, workspace_id, status) values
  ('a0000000-0000-4000-8000-00000000000a', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'active'),
  ('b0000000-0000-4000-8000-00000000000b', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'active');

insert into public.crypto_nonces (key_scope, key_id, iv) values
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'EEEEEEEEEEEEEEEE'),
  ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'IIIIIIIIIIIIIIII');

insert into public.pages (id, workspace_id, kind, title_ciphertext) values
  ('a0000001-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC')),
  ('a0000003-0000-4000-8000-000000000003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'markdown',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC'));

insert into public.page_content (page_id, ciphertext) values
  ('a0000001-0000-4000-8000-000000000001',
   pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'EEEEEEEEEEEEEEEE'));

select throws_ok(
  $q$insert into public.page_content (page_id, ciphertext)
     values ('a0000003-0000-4000-8000-000000000003', 'not-sealed')$q$,
  'P0001',
  null,
  'page_content rejects a row that is not a sealed envelope'
);

select throws_ok(
  $q$insert into public.page_content (page_id, ciphertext)
     values ('a0000003-0000-4000-8000-000000000003',
             'v3.b0000000-0000-4000-8000-00000000000b.FFFFFFFFFFFFFFFF.AAAAAAAAAAAAAAAAAAAAAAAA')$q$,
  'P0001',
  null,
  'page_content rejects a key from another workspace'
);

select throws_ok(
  $q$insert into public.crypto_nonces (key_scope, key_id, iv)
     values ('workspace', 'a0000000-0000-4000-8000-00000000000a', 'CCCCCCCCCCCCCCCC')$q$,
  '23505',
  null,
  'crypto_nonces rejects a reused nonce'
);

update public.page_content
   set ciphertext = pg_temp.sealed('a0000000-0000-4000-8000-00000000000a', 'IIIIIIIIIIIIIIII')
 where page_id = 'a0000001-0000-4000-8000-000000000001';

select is(
  (select version from public.page_content
    where page_id = 'a0000001-0000-4000-8000-000000000001'),
  2,
  'bump_page_content_version increments the version on update'
);

delete from public.pages where id = 'a0000001-0000-4000-8000-000000000001';

select is(
  (select count(*)::int from public.page_content
    where page_id = 'a0000001-0000-4000-8000-000000000001'),
  0,
  'deleting a page cascades to its page_content row'
);

select * from finish();

rollback;
