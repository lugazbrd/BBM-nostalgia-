-- BBM REWIND - MIGRATION 0004: GROUPS AND STATUS FEED
begin;

create table if not exists public.chat_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  description text default '',
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id uuid not null references public.chat_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  joined_at timestamptz not null default now(),
  primary key (group_id,user_id)
);

create table if not exists public.group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.chat_groups(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create table if not exists public.status_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

alter table public.chat_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_messages enable row level security;
alter table public.status_posts enable row level security;

grant select, insert, update, delete on public.chat_groups to authenticated;
grant select, insert, update, delete on public.group_members to authenticated;
grant select, insert on public.group_messages to authenticated;
grant select, insert, delete on public.status_posts to authenticated;

drop policy if exists "groups_member_read" on public.chat_groups;
create policy "groups_member_read" on public.chat_groups
for select to authenticated using (
  exists(select 1 from public.group_members gm where gm.group_id=id and gm.user_id=auth.uid())
);
drop policy if exists "groups_create_self" on public.chat_groups;
create policy "groups_create_self" on public.chat_groups
for insert to authenticated with check (owner_id=auth.uid());
drop policy if exists "groups_owner_update" on public.chat_groups;
create policy "groups_owner_update" on public.chat_groups
for update to authenticated using (owner_id=auth.uid()) with check (owner_id=auth.uid());
drop policy if exists "groups_owner_delete" on public.chat_groups;
create policy "groups_owner_delete" on public.chat_groups
for delete to authenticated using (owner_id=auth.uid());

drop policy if exists "group_members_read" on public.group_members;
create policy "group_members_read" on public.group_members
for select to authenticated using (
  exists(select 1 from public.group_members mine where mine.group_id=public.group_members.group_id and mine.user_id=auth.uid())
);
drop policy if exists "group_members_join" on public.group_members;
create policy "group_members_join" on public.group_members
for insert to authenticated with check (
  user_id=auth.uid() and exists(
    select 1 from public.chat_groups g
    where g.id=group_id and (g.owner_id=auth.uid() or exists(
      select 1 from public.group_members gm where gm.group_id=g.id and gm.user_id=auth.uid()
    ))
  )
);
drop policy if exists "group_members_leave" on public.group_members;
create policy "group_members_leave" on public.group_members
for delete to authenticated using (user_id=auth.uid());

drop policy if exists "group_messages_member_read" on public.group_messages;
create policy "group_messages_member_read" on public.group_messages
for select to authenticated using (
  exists(select 1 from public.group_members gm where gm.group_id=public.group_messages.group_id and gm.user_id=auth.uid())
);
drop policy if exists "group_messages_member_send" on public.group_messages;
create policy "group_messages_member_send" on public.group_messages
for insert to authenticated with check (
  sender_id=auth.uid() and exists(
    select 1 from public.group_members gm where gm.group_id=group_id and gm.user_id=auth.uid()
  )
);

drop policy if exists "status_read_signed_in" on public.status_posts;
create policy "status_read_signed_in" on public.status_posts
for select to authenticated using (expires_at>now());
drop policy if exists "status_insert_self" on public.status_posts;
create policy "status_insert_self" on public.status_posts
for insert to authenticated with check (user_id=auth.uid());
drop policy if exists "status_delete_self" on public.status_posts;
create policy "status_delete_self" on public.status_posts
for delete to authenticated using (user_id=auth.uid());

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='group_messages') then
    alter publication supabase_realtime add table public.group_messages;
  end if;
end $$;

commit;