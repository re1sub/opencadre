-- Invites must keep working after the workspace_members insert policy was
-- tightened (20261214130000). accept_invite() is security definer, so it does
-- not go through the insert policy at all; this proves the path end to end.

begin;

create extension if not exists pgtap with schema extensions;

select plan(5);

insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   confirmation_token, recovery_token, email_change_token_new, email_change,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
   is_sso_user, is_anonymous)
values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111',
   'authenticated', 'authenticated', 'invitee@rls.test',
   crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222',
   'authenticated', 'authenticated', 'inviter@rls.test',
   crypt('rls-password', gen_salt('bf')), now(), '', '', '', '',
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), false, false);

insert into public.workspaces (id, owner_id) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222');

insert into public.workspace_members (workspace_id, user_id, role, email) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222',
   'owner', 'inviter@rls.test');

-- Pending invite for the invited user, and one for a different email.
insert into public.workspace_members (workspace_id, role, email, invite_token) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'member', 'invitee@rls.test',
   'dddddddd-dddd-4ddd-8ddd-dddddddddddd'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'member', 'someone-else@rls.test',
   'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee');

set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select is(
  public.accept_invite('dddddddd-dddd-4ddd-8ddd-dddddddddddd'),
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid,
  'accept_invite links the invite to the signed-in user'
);

select is(
  (select user_id from public.workspace_members
    where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
      and email = 'invitee@rls.test'),
  '11111111-1111-1111-1111-111111111111'::uuid,
  'accepted invite now belongs to the user'
);

select is(
  (select invite_token from public.workspace_members
    where workspace_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
      and email = 'invitee@rls.test'),
  null,
  'accepted invite token is cleared'
);

select is(
  public.accept_invite('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'),
  null,
  'a token for another email cannot be claimed'
);

select is(
  public.is_workspace_member('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                             '11111111-1111-1111-1111-111111111111'),
  true,
  'accepted member is now a member of the workspace'
);

select * from finish();

rollback;
