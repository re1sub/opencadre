-- Prune expired device link requests with the other retention data.

create or replace function public.cleanup_expired_data()
returns void
language plpgsql
security definer
set search_path to '' as $fn$
begin
  delete from public.activity_logs
   where created_at < now() - interval '90 days';

  delete from public.security_events
   where created_at < now() - interval '365 days';

  delete from public.ai_requests
   where created_at < now() - interval '30 days';

  delete from public.notifications
   where created_at < now() - interval '90 days';

  delete from public.device_link_requests
   where expires_at < now() - interval '1 day';
end;
$fn$;

revoke all on function public.cleanup_expired_data() from public;
grant execute on function public.cleanup_expired_data() to service_role;
