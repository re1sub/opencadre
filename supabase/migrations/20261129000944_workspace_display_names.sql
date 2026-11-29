-- Workspace-visible display names.
--
-- The profile copy stays sealed to the user's own content key. This second copy
-- is sealed with the workspace key, so every member can decrypt it after their
-- vault unlocks, while the server still never receives a plaintext name.

create table if not exists public.workspace_display_names (
  id                     uuid        primary key default gen_random_uuid(),
  workspace_id           uuid        not null references public.workspaces(id) on delete cascade,
  user_id                uuid        not null references auth.users(id) on delete cascade,
  display_name_ciphertext text,
  created_at             timestamptz default now() not null,
  updated_at             timestamptz default now() not null,
  unique (workspace_id, user_id)
);

alter table public.workspace_display_names enable row level security;
grant select, insert, update, delete on public.workspace_display_names to authenticated;
grant all on public.workspace_display_names to service_role;

drop policy if exists "Workspace display names: members read" on public.workspace_display_names;
create policy "Workspace display names: members read" on public.workspace_display_names
  for select to authenticated
  using (public.is_workspace_member(workspace_id, (select auth.uid())));

drop policy if exists "Workspace display names: own insert" on public.workspace_display_names;
create policy "Workspace display names: own insert" on public.workspace_display_names
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_workspace_member(workspace_id, (select auth.uid()))
  );

drop policy if exists "Workspace display names: own update" on public.workspace_display_names;
create policy "Workspace display names: own update" on public.workspace_display_names
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.is_workspace_member(workspace_id, (select auth.uid()))
  );

drop policy if exists "Workspace display names: own delete" on public.workspace_display_names;
create policy "Workspace display names: own delete" on public.workspace_display_names
  for delete to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.tg_workspace_display_names_encrypted()
returns trigger language plpgsql security definer set search_path to '' as $fn$
begin
  perform public.assert_sealed_in_scope(
    new.display_name_ciphertext,
    'workspace',
    new.workspace_id,
    'workspace_display_names.display_name',
    704
  );
  new.updated_at = now();
  return new;
end $fn$;

drop trigger if exists workspace_display_names_encrypted on public.workspace_display_names;
create trigger workspace_display_names_encrypted
before insert or update of display_name_ciphertext on public.workspace_display_names
for each row execute function public.tg_workspace_display_names_encrypted();

-- A removed member must not leave a name row behind for the next member with
-- the same account.

create or replace function public.tg_workspace_display_name_member_removed()
returns trigger language plpgsql security definer set search_path to '' as $fn$
begin
  delete from public.workspace_display_names
   where workspace_id = old.workspace_id
     and user_id = old.user_id;
  return old;
end $fn$;

drop trigger if exists workspace_display_name_member_removed on public.workspace_members;
create trigger workspace_display_name_member_removed
after delete on public.workspace_members
for each row execute function public.tg_workspace_display_name_member_removed();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'workspace_display_names'
  ) then
    alter publication supabase_realtime add table public.workspace_display_names;
  end if;
end $$;

-- Rotation support for the new table. Each function is recreated so the
-- existing signature and grants stay unchanged.

create or replace function public.begin_workspace_key_rotation(
  p_workspace_id uuid,
  p_new_key_id uuid,
  p_old_key_id uuid,
  p_wrapped_keys jsonb
) returns uuid
language plpgsql security definer set search_path to '' as $fn$
declare
  v_actor uuid := (select auth.uid());
  v_rotation uuid;
  v_total integer;
  v_item jsonb;
  v_member_count integer;
  v_wrapped_count integer;
begin
  if not public.is_workspace_owner_or_admin(p_workspace_id, v_actor) then
    raise exception 'not authorized';
  end if;

  perform 1 from public.key_rotations
   where workspace_id = p_workspace_id and status in ('pending','running');
  if found then raise exception 'rotation already active'; end if;

  if jsonb_typeof(p_wrapped_keys) is distinct from 'array' then
    raise exception 'wrapped keys must be an array';
  end if;

  if not exists (
    select 1 from public.content_keys
     where id = p_old_key_id and workspace_id = p_workspace_id and status = 'active'
  ) then
    raise exception 'old key is not active';
  end if;

  for v_item in select * from jsonb_array_elements(p_wrapped_keys)
  loop
    if not public.is_workspace_member(p_workspace_id, (v_item->>'user_id')::uuid) then
      raise exception 'wrapped key for non-member';
    end if;
    if jsonb_typeof(v_item->'wrapped_key') is null then
      raise exception 'missing wrapped key';
    end if;
  end loop;

  select count(distinct (v_item->>'user_id')::uuid)
    into v_wrapped_count
    from jsonb_array_elements(p_wrapped_keys) v_item;
  select count(*) into v_member_count
    from public.workspace_members where workspace_id = p_workspace_id and user_id is not null;
  if v_wrapped_count <> v_member_count then
    raise exception 'wrapped keys do not cover all members';
  end if;

  -- Retire the old key before inserting the new one so the one-active-key index
  -- is never violated.
  update public.content_keys
     set status = 'rotating'
   where id = p_old_key_id and workspace_id = p_workspace_id and status = 'active';
  if not found then raise exception 'old key is not active'; end if;

  insert into public.content_keys (id, workspace_id, status)
  values (p_new_key_id, p_workspace_id, 'active');

  for v_item in select * from jsonb_array_elements(p_wrapped_keys)
  loop
    insert into public.workspace_keys (workspace_id, user_id, key_id, wrapped_key)
    values (
      p_workspace_id,
      (v_item->>'user_id')::uuid,
      p_new_key_id,
      v_item->'wrapped_key'
    )
    on conflict (workspace_id, user_id, key_id) do nothing;
  end loop;

  select
    (select count(*) from public.pages where workspace_id = p_workspace_id) +
    (select count(*) from public.page_content pc join public.pages p on p.id = pc.page_id where p.workspace_id = p_workspace_id) +
    (select count(*) from public.tags where workspace_id = p_workspace_id) +
    (select count(*) from public.columns c join public.pages p on p.id = c.page_id where p.workspace_id = p_workspace_id) +
    (select count(*) from public.cards c join public.pages p on p.id = c.page_id where p.workspace_id = p_workspace_id) +
    (select count(*) from public.comments cm where public.comment_workspace_id(cm.thread_id) = p_workspace_id) +
    (select count(*) from public.notifications where workspace_id = p_workspace_id and title_ciphertext is not null) +
    (select count(*) from public.notifications where workspace_id = p_workspace_id and body_ciphertext is not null) +
    (select count(*) from public.ydocs where workspace_id = p_workspace_id) +
    (select count(*) from public.workspace_display_names where workspace_id = p_workspace_id and display_name_ciphertext is not null) +
    (select 1 from public.workspaces where id = p_workspace_id and name_ciphertext is not null) +
    (select 1 from public.workspaces where id = p_workspace_id and description_ciphertext is not null)
    into v_total;

  insert into public.key_rotations (id, workspace_id, from_key_id, to_key_id, status, total_count, started_at)
  values (gen_random_uuid(), p_workspace_id, p_old_key_id, p_new_key_id, 'running', v_total, now())
  returning id into v_rotation;

  update public.workspaces
     set rotation_required = false
   where id = p_workspace_id;

  return v_rotation;
end;
$fn$;

create or replace function public.rotation_batch(
  p_workspace_id uuid,
  p_after text,
  p_limit int default 50
) returns table (
  record_key text,
  table_name text,
  row_id uuid,
  secondary_id text,
  field text,
  ciphertext text
)
language plpgsql stable security definer set search_path to '' as $fn$
begin
  if not public.is_workspace_member(p_workspace_id, (select auth.uid())) then
    raise exception 'not a workspace member';
  end if;
  p_limit := least(greatest(coalesce(p_limit, 50), 1), 200);

  return query
  select 'workspace_name:' || w.id::text, 'workspaces', w.id, null::text, 'name', w.name_ciphertext
    from public.workspaces w where w.id = p_workspace_id and 'workspace_name:' || w.id::text > p_after
  union all
  select 'workspace_description:' || w.id::text, 'workspaces', w.id, null::text, 'description', w.description_ciphertext
    from public.workspaces w where w.id = p_workspace_id and w.description_ciphertext is not null and 'workspace_description:' || w.id::text > p_after
  union all
  select 'page_title:' || p.id::text, 'pages', p.id, null::text, 'title', p.title_ciphertext
    from public.pages p where p.workspace_id = p_workspace_id and 'page_title:' || p.id::text > p_after
  union all
  select 'page_content:' || pc.id::text, 'page_content', pc.id, p.id::text, 'content', pc.ciphertext
    from public.page_content pc join public.pages p on p.id = pc.page_id
   where p.workspace_id = p_workspace_id and 'page_content:' || pc.id::text > p_after
  union all
  select 'tag:' || t.id::text, 'tags', t.id, null::text, 'name', t.ciphertext
    from public.tags t where t.workspace_id = p_workspace_id and 'tag:' || t.id::text > p_after
  union all
  select 'column:' || c.id::text, 'columns', c.id, p.id::text, 'title', c.ciphertext
    from public.columns c join public.pages p on p.id = c.page_id
   where p.workspace_id = p_workspace_id and 'column:' || c.id::text > p_after
  union all
  select 'card:' || c.id::text, 'cards', c.id, p.id::text, 'content', c.ciphertext
    from public.cards c join public.pages p on p.id = c.page_id
   where p.workspace_id = p_workspace_id and 'card:' || c.id::text > p_after
  union all
  select 'comment:' || cm.id::text, 'comments', cm.id, null::text, 'body', cm.ciphertext
    from public.comments cm
   where public.comment_workspace_id(cm.thread_id) = p_workspace_id and 'comment:' || cm.id::text > p_after
  union all
  select 'notification_title:' || n.id::text, 'notifications', n.id,
         coalesce(n.data->>'comment_id', n.entity_id::text), 'title', n.title_ciphertext
    from public.notifications n
   where n.workspace_id = p_workspace_id and 'notification_title:' || n.id::text > p_after
  union all
  select 'notification_body:' || n.id::text, 'notifications', n.id,
         coalesce(n.data->>'comment_id', n.entity_id::text), 'body', n.body_ciphertext
    from public.notifications n
   where n.workspace_id = p_workspace_id and n.body_ciphertext is not null and 'notification_body:' || n.id::text > p_after
  union all
  select 'workspace_display_name:' || wd.workspace_id::text || ':' || wd.user_id::text,
         'workspace_display_names', wd.id, wd.user_id::text, 'display_name', wd.display_name_ciphertext
    from public.workspace_display_names wd
   where wd.workspace_id = p_workspace_id
     and wd.display_name_ciphertext is not null
     and 'workspace_display_name:' || wd.workspace_id::text || ':' || wd.user_id::text > p_after
  union all
  select 'ydoc:' || y.entity_type || ':' || y.entity_id::text, 'ydocs', y.id, y.entity_type || ':' || y.entity_id::text, 'state', y.state
    from public.ydocs y where y.workspace_id = p_workspace_id and 'ydoc:' || y.entity_type || ':' || y.entity_id::text > p_after
  order by 1
  limit p_limit;
end;
$fn$;

create or replace function public.complete_rotation(p_rotation_id uuid)
returns void
language plpgsql security definer set search_path to '' as $fn$
declare r public.key_rotations%rowtype; v_left integer;
begin
  select * into r from public.key_rotations where id = p_rotation_id;
  if r.id is null or r.status <> 'running' then raise exception 'rotation is not running'; end if;
  if not public.is_workspace_owner_or_admin(r.workspace_id, (select auth.uid())) then
    raise exception 'not authorized';
  end if;

  select
    (select count(*) from public.pages where workspace_id = r.workspace_id and split_part(title_ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.page_content pc join public.pages p on p.id = pc.page_id where p.workspace_id = r.workspace_id and split_part(pc.ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.tags where workspace_id = r.workspace_id and split_part(ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.columns c join public.pages p on p.id = c.page_id where p.workspace_id = r.workspace_id and split_part(c.ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.cards c join public.pages p on p.id = c.page_id where p.workspace_id = r.workspace_id and split_part(c.ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.comments cm where public.comment_workspace_id(cm.thread_id) = r.workspace_id and split_part(cm.ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.notifications where workspace_id = r.workspace_id and (split_part(title_ciphertext,'.',2) = r.from_key_id::text or split_part(body_ciphertext,'.',2) = r.from_key_id::text)) +
    (select count(*) from public.ydocs where workspace_id = r.workspace_id and split_part(state,'.',2) = r.from_key_id::text) +
    (select count(*) from public.workspace_display_names where workspace_id = r.workspace_id and split_part(display_name_ciphertext,'.',2) = r.from_key_id::text) +
    (select count(*) from public.workspaces where id = r.workspace_id and (split_part(name_ciphertext,'.',2) = r.from_key_id::text or split_part(description_ciphertext,'.',2) = r.from_key_id::text))
    into v_left;

  if v_left > 0 then raise exception 'rotation verification failed'; end if;

  update public.content_keys set status = 'retired', retired_at = now() where id = r.from_key_id;
  delete from public.workspace_keys where key_id = r.from_key_id;
  delete from public.crypto_nonces where key_scope = 'workspace' and key_id = r.from_key_id;
  update public.key_rotations set status = 'completed', completed_at = now() where id = p_rotation_id;
end;
$fn$;
