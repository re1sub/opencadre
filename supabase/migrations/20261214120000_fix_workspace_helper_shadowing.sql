-- is_workspace_member() and get_user_role() declared parameters named
-- workspace_id / user_id, the same names as the columns in their WHERE clause.
-- Postgres resolved those bare names to the columns, so the comparison was
-- workspace_members.workspace_id = workspace_members.workspace_id: both
-- helpers matched any row. Every policy built on them failed open, and any
-- signed-in user could read and write other workspaces.
-- $1 / $2 always mean the arguments, so the comparison is real again.

create or replace function public.is_workspace_member(
  workspace_id uuid,
  user_id      uuid
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select exists (
    select 1
    from public.workspace_members m
    where m.workspace_id = $1
      and m.user_id = $2
  );
$function$;

create or replace function public.get_user_role (
  workspace_id uuid,
  user_id      uuid
)
  RETURNS text
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select m.role
  from public.workspace_members m
  where m.workspace_id = $1
    and m.user_id = $2;
$function$;
