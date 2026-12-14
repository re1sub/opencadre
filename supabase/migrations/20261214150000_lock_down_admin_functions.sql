-- Every callable function in public was executable by PUBLIC, so anon and any
-- signed-in user could call admin helpers. delete_user_account(uuid) has no
-- caller check, so an anonymous visitor could delete any account by id, after
-- resolving an email with lookup_confirmed_user_id().
-- Rule: callable functions are granted to authenticated and service_role, the
-- session-only helper set is also granted to anon, and the admin four are
-- service_role only. Trigger and event-trigger functions are left alone.

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
  loop
    execute format('revoke all on function %s from public', f.sig);
    execute format('revoke all on function %s from anon', f.sig);
  end loop;
end $$;

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
  loop
    if f.sig::text not like 'delete_user_account(%'
      and f.sig::text not like 'delete_user_sessions(%'
      and f.sig::text not like 'cleanup_expired_data(%'
      and f.sig::text not like 'lookup_confirmed_user_id(%'
    then
      execute format('grant execute on function %s to authenticated', f.sig);
    end if;
    execute format('grant execute on function %s to service_role', f.sig);
  end loop;
end $$;

-- Anonymous visitors only need the invite read path and the policy helpers.
grant execute on function public.get_invite_details(uuid) to anon;
grant execute on function public.accept_invite(uuid) to anon;
grant execute on function public.is_workspace_member(uuid, uuid) to anon;
grant execute on function public.get_user_role(uuid, uuid) to anon;
grant execute on function public.is_workspace_owner_or_admin(uuid, uuid) to anon;

revoke execute on function public.delete_user_account(uuid) from authenticated;
revoke execute on function public.delete_user_sessions(uuid) from authenticated;
revoke execute on function public.cleanup_expired_data() from authenticated;
revoke execute on function public.lookup_confirmed_user_id(text) from authenticated;

-- Edge functions call these with the service_role key.
grant execute on function public.delete_user_account(uuid) to service_role;
grant execute on function public.delete_user_sessions(uuid) to service_role;
grant execute on function public.cleanup_expired_data() to service_role;
grant execute on function public.lookup_confirmed_user_id(text) to service_role;
