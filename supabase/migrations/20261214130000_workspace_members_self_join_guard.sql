-- The insert policy allowed any signed-in user to add themselves to any
-- workspace whose id they knew, with any role (owner included), because the
-- self branch only checked user_id = auth.uid().
-- A self row is now valid only for the workspace owner, which is the bootstrap
-- sequence: create the workspace, then add yourself as its owner.
-- Invites do not use this policy: accept_invite() is security definer.

drop policy if exists "Workspace members: admin insert" on public.workspace_members;

create policy "Workspace members: admin insert" on public.workspace_members
  for insert
  with check (
    (
      user_id = (select auth.uid())
      and exists (
        select 1
        from public.workspaces w
        where w.id = workspace_members.workspace_id
          and w.owner_id = (select auth.uid())
      )
    )
    or public.get_user_role(workspace_id, (select auth.uid())) = any (array['owner', 'admin'])
  );
