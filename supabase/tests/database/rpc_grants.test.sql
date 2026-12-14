-- No backdoor through the RPC surface: an anonymous visitor may call only the
-- invite read path and the policy helpers, and admin helpers belong to
-- service_role. Regression guard for 20261214150000.

begin;

create extension if not exists pgtap with schema extensions;

select plan(7);

select is(
  (select count(*)::int
     from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
      and has_function_privilege('anon', p.oid, 'execute')
      and p.proname not in (
        'accept_invite',
        'get_invite_details',
        'get_user_role',
        'is_workspace_member',
        'is_workspace_owner_or_admin'
      )),
  0,
  'anonymous can execute only the allow-listed functions'
);

select is(
  has_function_privilege('anon', 'public.delete_user_account(uuid)', 'execute'),
  false,
  'anonymous cannot execute delete_user_account'
);

select is(
  has_function_privilege('authenticated', 'public.delete_user_account(uuid)', 'execute'),
  false,
  'signed-in user cannot execute delete_user_account'
);

select is(
  has_function_privilege('service_role', 'public.delete_user_account(uuid)', 'execute'),
  true,
  'service_role keeps delete_user_account for the delete-account edge function'
);

select is(
  has_function_privilege('anon', 'public.lookup_confirmed_user_id(text)', 'execute'),
  false,
  'anonymous cannot turn an email into a user id'
);

select is(
  has_function_privilege('authenticated', 'public.delete_user_sessions(uuid)', 'execute'),
  false,
  'signed-in user cannot revoke another user sessions'
);

set local role anon;
select set_config('request.jwt.claims', '{}', true);

select throws_ok(
  $q$select public.delete_user_account('00000000-0000-0000-0000-000000000001')$q$,
  '42501',
  null,
  'anonymous call to delete_user_account is refused'
);

select * from finish();

rollback;
