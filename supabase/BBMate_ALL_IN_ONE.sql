-- BBMate consolidated setup for a FRESH Supabase project only.
-- Existing projects must apply only their next unapplied migration; do not rerun this bundle.
-- Generated in migration order from migrations 0001-0023. One transaction; errors roll back.
-- Never expose service_role keys in frontend code.

begin;

-- ==================== 0001_initial_schema.sql ====================
-- BBM Rewind initial Supabase schema

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  pin text unique,
  display_name text,
  avatar_url text,
  status text not null default 'Available',
  created_at timestamptz not null default now()
);

create or replace function public.new_profile()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.profiles(id,email,pin,display_name)
  values (
    new.id,
    new.email,
    upper(substr(replace(new.id::text,'-',''),1,8)),
    coalesce(nullif(split_part(coalesce(new.email,''),'@',1),''),'BBM User')
  )
  on conflict (id) do update set email=excluded.email;
  return new;
end;
$$;

-- Backfill profiles for accounts that existed before this migration.
insert into public.profiles(id,email,pin,display_name)
select
  u.id,
  u.email,
  upper(substr(replace(u.id::text,'-',''),1,8)),
  coalesce(nullif(split_part(coalesce(u.email,''),'@',1),''),'BBM User')
from auth.users u
on conflict (id) do update set email=excluded.email;

drop trigger if exists auth_user_profile on auth.users;
create trigger auth_user_profile after insert on auth.users
for each row execute function public.new_profile();

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  unique(user_id,friend_id),
  check(user_id <> friend_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check(sender_id <> recipient_id),
  check(body is null or char_length(body) <= 4000)
);

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.messages enable row level security;

grant select, update on public.profiles to authenticated;
grant select, insert, update on public.friendships to authenticated;
grant select, insert, update on public.messages to authenticated;

-- ==================== 0002_owner_verified_badge.sql ====================
-- BBM Rewind: owner verification badge
-- Run in Supabase SQL Editor after the profiles table exists.
alter table public.profiles
  add column if not exists is_verified boolean not null default false;

create or replace function public.protect_profile_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Authenticated users may not grant or remove verification themselves.
  -- Supabase SQL Editor/admin operations run without an end-user auth.uid().
  if auth.uid() is not null and new.is_verified is distinct from old.is_verified then
    raise exception 'Verification status can only be changed by the project owner';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_verification on public.profiles;
create trigger protect_profile_verification
before update on public.profiles
for each row execute function public.protect_profile_verification();

-- OWNER ACTIVATION:
-- 1) Register/login with the owner's account.
-- 2) Find its UUID in Supabase Dashboard > Authentication > Users.
-- 3) Replace YOUR_OWNER_USER_UUID below and run this statement in SQL Editor:
-- update public.profiles set is_verified = true where id = 'YOUR_OWNER_USER_UUID';
--
-- Do not expose service_role keys in frontend code.

-- ==================== 0003_security_and_friend_lookup.sql ====================
-- BBM Rewind: tighten profile privacy and friend-request permissions.
-- Apply after 0001 schema and 0002 owner badge migration.

drop policy if exists "profile signed-in read" on public.profiles;
drop policy if exists "profile self update" on public.profiles;
drop policy if exists "profiles_read_linked" on public.profiles;
drop policy if exists "profiles_update_self" on public.profiles;

create policy "profiles_read_linked"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or exists (
    select 1 from public.friendships f
    where (f.user_id = auth.uid() and f.friend_id = profiles.id)
       or (f.friend_id = auth.uid() and f.user_id = profiles.id)
  )
);

create policy "profiles_update_self"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "friendship participants read" on public.friendships;
drop policy if exists "request self" on public.friendships;
drop policy if exists "participants update friendship" on public.friendships;
drop policy if exists "friendships_read_participant" on public.friendships;
drop policy if exists "friendships_create_request" on public.friendships;
drop policy if exists "friendships_accept_request" on public.friendships;

create policy "friendships_read_participant"
on public.friendships for select to authenticated
using (user_id = auth.uid() or friend_id = auth.uid());

create policy "friendships_create_request"
on public.friendships for insert to authenticated
with check (user_id = auth.uid() and friend_id <> auth.uid() and status = 'pending');

-- Only the recipient can accept a pending request. No client can rewrite participants.
create policy "friendships_accept_request"
on public.friendships for update to authenticated
using (friend_id = auth.uid() and status = 'pending')
with check (friend_id = auth.uid() and status = 'accepted');

drop policy if exists "messages participants read" on public.messages;
drop policy if exists "sender inserts" on public.messages;
drop policy if exists "recipient read receipt" on public.messages;
drop policy if exists "messages_read_participant" on public.messages;
drop policy if exists "messages_send_to_contact" on public.messages;
drop policy if exists "messages_recipient_receipt" on public.messages;

create policy "messages_read_participant"
on public.messages for select to authenticated
using (sender_id = auth.uid() or recipient_id = auth.uid());

create policy "messages_send_to_contact"
on public.messages for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.user_id = auth.uid() and f.friend_id = recipient_id)
        or (f.friend_id = auth.uid() and f.user_id = recipient_id))
  )
);

create policy "messages_recipient_receipt"
on public.messages for update to authenticated
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

-- Exact-email lookup returns only the fields needed to send a friend request.
-- It avoids granting every signed-in user broad access to the profiles table.
create or replace function public.find_profile_by_email(p_email text)
returns table(id uuid, email text, pin text, display_name text)
language sql
security definer
set search_path = public
stable
as $$
  select p.id, p.email, p.pin, p.display_name
  from public.profiles p
  where lower(p.email) = lower(trim(p_email))
    and auth.uid() is not null
    and p.id <> auth.uid()
  limit 1;
$$;

revoke all on function public.find_profile_by_email(text) from public;
grant execute on function public.find_profile_by_email(text) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ==================== 0004_groups_and_status.sql ====================
-- BBM REWIND - MIGRATION 0004: GROUPS AND STATUS FEED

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
  owner_id=auth.uid() or exists(select 1 from public.group_members gm where gm.group_id=id and gm.user_id=auth.uid())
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
  user_id=auth.uid()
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

-- ==================== 0005_private_attachments.sql ====================
-- BBM REWIND - MIGRATION 0005: PRIVATE CHAT ATTACHMENTS

alter table public.messages
  add column if not exists attachment_path text,
  add column if not exists attachment_name text,
  add column if not exists attachment_type text;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values (
  'chat-attachments',
  'chat-attachments',
  false,
  10485760,
  array[
    'image/jpeg','image/png','image/webp','image/gif',
    'application/pdf','text/plain',
    'application/zip','application/octet-stream',
    'audio/mpeg','audio/ogg','audio/webm'
  ]
)
on conflict (id) do update
set public=false, file_size_limit=10485760;

drop policy if exists "chat_files_upload_own_folder" on storage.objects;
create policy "chat_files_upload_own_folder"
on storage.objects for insert to authenticated
with check (
  bucket_id='chat-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
);

drop policy if exists "chat_files_read_participants" on storage.objects;
create policy "chat_files_read_participants"
on storage.objects for select to authenticated
using (
  bucket_id='chat-attachments'
  and (
    (storage.foldername(name))[1]=auth.uid()::text
    or (
      (storage.foldername(name))[2]=auth.uid()::text
      and exists (
        select 1 from public.friendships f
        where f.status='accepted'
          and (
            (f.user_id=auth.uid() and f.friend_id::text=(storage.foldername(name))[1])
            or
            (f.friend_id=auth.uid() and f.user_id::text=(storage.foldername(name))[1])
          )
      )
    )
  )
);

-- ==================== 0006_read_receipts.sql ====================
-- BBM REWIND - MIGRATION 0006: MESSAGE READ RECEIPTS

create or replace function public.mark_message_read(p_message_id uuid)
returns void
language plpgsql
security definer
set search_path=public
as $$
begin
  update public.messages
  set read_at=coalesce(read_at,now())
  where id=p_message_id
    and recipient_id=auth.uid();
end;
$$;

revoke all on function public.mark_message_read(uuid) from public;
grant execute on function public.mark_message_read(uuid) to authenticated;

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ==================== 0007_group_invites.sql ====================
-- BBM REWIND - MIGRATION 0007: GROUP MEMBER INVITES

create or replace function public.add_group_member(p_group_id uuid,p_email text)
returns void
language plpgsql
security definer
set search_path=public
as $$
declare
  target_id uuid;
  can_invite boolean;
begin
  select exists(
    select 1 from public.chat_groups g
    where g.id=p_group_id and g.owner_id=auth.uid()
  ) or exists(
    select 1 from public.group_members gm
    where gm.group_id=p_group_id and gm.user_id=auth.uid()
      and gm.role in ('owner','admin')
  ) into can_invite;

  if not can_invite then
    raise exception 'Only group owners and admins can invite members';
  end if;

  select id into target_id
  from public.profiles
  where lower(email)=lower(trim(p_email));

  if target_id is null then
    raise exception 'No account found for that email';
  end if;

  insert into public.group_members(group_id,user_id,role)
  values(p_group_id,target_id,'member')
  on conflict(group_id,user_id) do nothing;
end;
$$;

revoke all on function public.add_group_member(uuid,text) from public;
grant execute on function public.add_group_member(uuid,text) to authenticated;

-- ==================== 0008_message_edit_retract.sql ====================
-- BBM REWIND - MIGRATION 0008: EDIT AND RETRACT PRIVATE MESSAGES

alter table public.messages
  add column if not exists edited_at timestamptz,
  add column if not exists retracted_at timestamptz;

create or replace function public.edit_message(p_message_id uuid,p_new_body text)
returns void
language plpgsql
security definer
set search_path=public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_new_body is null or char_length(trim(p_new_body)) < 1 or char_length(p_new_body) > 4000 then
    raise exception 'Message must contain 1 to 4000 characters';
  end if;

  update public.messages
  set body=trim(p_new_body), edited_at=now()
  where id=p_message_id
    and sender_id=auth.uid()
    and created_at > now() - interval '15 minutes'
    and retracted_at is null
    and attachment_path is null;

  if not found then
    raise exception 'Message cannot be edited (only your text messages within 15 minutes)';
  end if;
end;
$$;

create or replace function public.retract_message(p_message_id uuid)
returns text
language plpgsql
security definer
set search_path=public
as $$
declare
  removed_path text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select attachment_path into removed_path
  from public.messages
  where id=p_message_id
    and sender_id=auth.uid()
    and retracted_at is null;

  if not found then
    raise exception 'Only your own active messages can be retracted';
  end if;

  update public.messages
  set body='Pesan ditarik',
      retracted_at=now(),
      edited_at=null,
      attachment_path=null,
      attachment_name=null,
      attachment_type=null
  where id=p_message_id
    and sender_id=auth.uid()
    and retracted_at is null;

  return removed_path;
end;
$$;

revoke all on function public.edit_message(uuid,text) from public;
revoke all on function public.retract_message(uuid) from public;
grant execute on function public.edit_message(uuid,text) to authenticated;
grant execute on function public.retract_message(uuid) to authenticated;

drop policy if exists "chat_files_delete_own_folder" on storage.objects;
create policy "chat_files_delete_own_folder"
on storage.objects for delete to authenticated
using (
  bucket_id='chat-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
);

-- ==================== 0009_message_reactions.sql ====================
-- BBM REWIND - MIGRATION 0009: MESSAGE REACTIONS

create table if not exists public.message_reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.messages(id) on delete cascade,
  group_message_id uuid references public.group_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','😮','😢','🔥','👏','🙏')),
  created_at timestamptz not null default now(),
  constraint message_reactions_one_target check (
    (message_id is not null and group_message_id is null)
    or (message_id is null and group_message_id is not null)
  )
);

create unique index if not exists message_reactions_private_user_unique
  on public.message_reactions(message_id,user_id) where message_id is not null;
create unique index if not exists message_reactions_group_user_unique
  on public.message_reactions(group_message_id,user_id) where group_message_id is not null;
create index if not exists message_reactions_private_message_idx on public.message_reactions(message_id);
create index if not exists message_reactions_group_message_idx on public.message_reactions(group_message_id);

alter table public.message_reactions enable row level security;

drop policy if exists "reactions_read_visible_messages" on public.message_reactions;
create policy "reactions_read_visible_messages" on public.message_reactions
for select to authenticated using (
  (message_id is not null and exists (
    select 1 from public.messages m
    where m.id=message_id and (m.sender_id=auth.uid() or m.recipient_id=auth.uid())
  ))
  or
  (group_message_id is not null and exists (
    select 1 from public.group_messages gm
    join public.group_members gmem on gmem.group_id=gm.group_id
    where gm.id=group_message_id and gmem.user_id=auth.uid()
  ))
);

drop policy if exists "reactions_insert_own_visible_messages" on public.message_reactions;
create policy "reactions_insert_own_visible_messages" on public.message_reactions
for insert to authenticated with check (
  user_id=auth.uid() and (
    (message_id is not null and exists (
      select 1 from public.messages m
      where m.id=message_id and (m.sender_id=auth.uid() or m.recipient_id=auth.uid())
    ))
    or
    (group_message_id is not null and exists (
      select 1 from public.group_messages gm
      join public.group_members gmem on gmem.group_id=gm.group_id
      where gm.id=group_message_id and gmem.user_id=auth.uid()
    ))
  )
);

drop policy if exists "reactions_delete_own" on public.message_reactions;
create policy "reactions_delete_own" on public.message_reactions
for delete to authenticated using (user_id=auth.uid());

grant select,insert,delete on public.message_reactions to authenticated;

-- ==================== 0010_group_message_membership_fix.sql ====================
-- BBMate migration 0010: tighten group message membership checks
-- Fixes an ambiguous outer-column reference in the original group message
-- INSERT policy. Each sender must be a member of the exact target group.

drop policy if exists "group_messages_member_send" on public.group_messages;

create policy "group_messages_member_send" on public.group_messages
for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1
    from public.group_members gm
    where gm.group_id = public.group_messages.group_id
      and gm.user_id = auth.uid()
  )
);

-- ==================== 0011_profile_and_message_privacy.sql ====================
-- BBMate migration 0011: least-privilege profile reads and message updates

-- Browser clients may update only read_at, never message content or metadata.
drop policy if exists "messages_recipient_receipt" on public.messages;
revoke update on public.messages from authenticated;
grant update(read_at) on public.messages to authenticated;
create policy "messages_recipient_receipt"
on public.messages for update to authenticated
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

-- Blocked relationships must not grant profile visibility.
drop policy if exists "profiles_read_linked" on public.profiles;
create policy "profiles_read_linked"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or exists (
    select 1 from public.friendships f
    where f.status <> 'blocked'
      and ((f.user_id = auth.uid() and f.friend_id = profiles.id)
        or (f.friend_id = auth.uid() and f.user_id = profiles.id))
  )
);

-- Keep account PIN out of direct profile reads and email lookup results.
revoke select, update on public.profiles from authenticated;
grant update (display_name,status,avatar_url) on public.profiles to authenticated;
grant select (id,email,display_name,avatar_url,status,is_verified,created_at)
on public.profiles to authenticated;

drop function if exists public.find_profile_by_email(text);
create function public.find_profile_by_email(p_email text)
returns table(id uuid,email text,display_name text)
language sql
security definer
set search_path=public
stable
as $$
  select p.id,p.email,p.display_name
  from public.profiles p
  where lower(p.email)=lower(trim(p_email))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$$;
revoke all on function public.find_profile_by_email(text) from public;
grant execute on function public.find_profile_by_email(text) to authenticated;

revoke insert on public.friendships from authenticated;
grant insert(user_id,friend_id,status) on public.friendships to authenticated;
revoke insert on public.group_members from authenticated;
grant insert(group_id,user_id) on public.group_members to authenticated;

-- Insert only client-supplied business fields; keep IDs/timestamps server-owned.
revoke insert on public.chat_groups from authenticated;
grant insert(name,description,owner_id) on public.chat_groups to authenticated;
revoke insert on public.group_messages from authenticated;
grant insert(group_id,sender_id,body) on public.group_messages to authenticated;
revoke insert on public.status_posts from authenticated;
grant insert(user_id,body) on public.status_posts to authenticated;

-- A friendship is a single undirected relationship. Collapse any reciprocal
-- legacy duplicates (preserving blocked/accepted state) before enforcing it.
with ranked as (
  select id,row_number() over (
    partition by least(user_id,friend_id),greatest(user_id,friend_id)
    order by case status when 'blocked' then 0 when 'accepted' then 1 else 2 end,
             created_at asc,id asc
  ) as rn
  from public.friendships
)
delete from public.friendships f using ranked r
where f.id=r.id and r.rn>1;

create unique index if not exists friendships_undirected_pair_unique
on public.friendships(least(user_id,friend_id),greatest(user_id,friend_id));

-- Prevent authenticated clients from changing friendship endpoints or injecting
-- forged receipt/edit/retract metadata into message rows.
revoke update on public.friendships from authenticated;
grant update(status) on public.friendships to authenticated;

revoke insert on public.messages from authenticated;
grant insert(sender_id,recipient_id,body,attachment_path,attachment_name,attachment_type)
on public.messages to authenticated;

-- Group members need to see fellow participants' membership and display names.
-- SECURITY DEFINER helpers avoid recursive RLS evaluation on group_members.
create or replace function public.can_view_group_member(p_group_id uuid,p_target_user uuid)
returns boolean
language sql
security definer
set search_path=public
stable
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id=p_group_id and gm.user_id=auth.uid()
  ) and exists (
    select 1 from public.group_members target
    where target.group_id=p_group_id and target.user_id=p_target_user
  );
$$;
revoke all on function public.can_view_group_member(uuid,uuid) from public;
grant execute on function public.can_view_group_member(uuid,uuid) to authenticated;

drop policy if exists "group_members_read" on public.group_members;
create policy "group_members_read" on public.group_members
for select to authenticated using (
  user_id=auth.uid()
  or public.can_view_group_member(group_id,user_id)
);

drop policy if exists "profiles_read_group_peers" on public.profiles;
create policy "profiles_read_group_peers" on public.profiles
for select to authenticated using (
  exists (
    select 1 from public.group_members gm
    where gm.user_id=profiles.id
      and public.can_view_group_member(gm.group_id,gm.user_id)
  )
);

-- ==================== 0012_group_member_role_compat.sql ====================
-- BBMate migration 0012: restore group member role metadata when absent
alter table public.group_members
  add column if not exists role text not null default 'member'
  check (role in ('owner','admin','member'));

-- ==================== 0013_private_pin_lookup.sql ====================
-- BBMate migration 0013: expose only the authenticated user's own PIN

create or replace function public.get_my_bbm_pin()
returns text
language sql
security definer
set search_path=public
stable
as $$
  select p.pin
  from public.profiles p
  where p.id = auth.uid()
  limit 1;
$$;

revoke all on function public.get_my_bbm_pin() from public;
grant execute on function public.get_my_bbm_pin() to authenticated;

-- ==================== 0014_status_contact_privacy.sql ====================
-- BBMate migration 0014: limit status visibility to the account and accepted contacts

drop policy if exists "status_read_signed_in" on public.status_posts;
drop policy if exists "status_read_contacts" on public.status_posts;

create policy "status_read_contacts"
on public.status_posts for select to authenticated
using (
  expires_at > now()
  and (
    user_id = auth.uid()
    or exists (
      select 1
      from public.friendships f
      where f.status = 'accepted'
        and (
          (f.user_id = auth.uid() and f.friend_id = status_posts.user_id)
          or
          (f.friend_id = auth.uid() and f.user_id = status_posts.user_id)
        )
    )
  )
);

-- ==================== 0015_private_profile_email.sql ====================
-- BBMate migration 0015: keep profile email addresses private from linked accounts

-- Email is used internally for account lookup and group invitations, but
-- should not be exposed by ordinary profile reads to contacts or group peers.
revoke select (email) on public.profiles from authenticated;

-- The browser only needs the matched account ID to send a contact request.
drop function if exists public.find_profile_by_email(text);
create function public.find_profile_by_email(p_email text)
returns table(id uuid)
language sql
security definer
set search_path=public
stable
as $bbmate$
  select p.id
  from public.profiles p
  where lower(p.email)=lower(trim(p_email))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$bbmate$;

revoke all on function public.find_profile_by_email(text) from public;
grant execute on function public.find_profile_by_email(text) to authenticated;

-- ==================== 0016_attachment_message_access.sql ====================
-- BBMate migration 0016: restrict recipient access to files linked to a real private message

-- The old folder-based rule allowed a recipient to read every object placed
-- under a sender/recipient folder, including orphaned or unreferenced files.
-- Require an exact attachment_path row addressed to the authenticated recipient.
drop policy if exists "chat_files_read_participants" on storage.objects;
create policy "chat_files_read_participants"
on storage.objects for select to authenticated
using (
  bucket_id = 'chat-attachments'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or (
      (storage.foldername(name))[2] = auth.uid()::text
      and exists (
        select 1
        from public.messages m
        where m.attachment_path = name
          and m.sender_id::text = (storage.foldername(name))[1]
          and m.recipient_id = auth.uid()
      )
    )
  )
);

-- Owner badge: after account creation, follow OWNER_BADGE.md for manual activation.

-- ==================== 0017_friend_lookup_by_email_or_pin.sql ====================
-- BBMate migration 0017: reliable friend lookup by email or PIN

-- Read the canonical email from Supabase Auth rather than relying on a
-- potentially stale profiles.email copy.
drop function if exists public.find_profile_by_email(text);
create function public.find_profile_by_email(p_email text)
returns table(id uuid)
language sql
security definer
set search_path=public
stable
as $bbmate$
  select p.id
  from auth.users u
  join public.profiles p on p.id=u.id
  where lower(u.email)=lower(trim(p_email))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$bbmate$;

revoke all on function public.find_profile_by_email(text) from public;
grant execute on function public.find_profile_by_email(text) to authenticated;

-- PIN lookup returns only the account ID; PINs and email addresses stay private.
create or replace function public.find_profile_by_pin(p_pin text)
returns table(id uuid)
language sql
security definer
set search_path=public
stable
as $bbmate$
  select p.id
  from public.profiles p
  where upper(p.pin)=upper(trim(p_pin))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$bbmate$;

revoke all on function public.find_profile_by_pin(text) from public;
grant execute on function public.find_profile_by_pin(text) to authenticated;

-- ==================== 0018_profile_avatars.sql ====================
-- BBMate profile avatars: private images readable by the owner and linked contacts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', false, 3145728,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update
set public = false,
    file_size_limit = 3145728,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists profile_avatars_read_linked on storage.objects;
create policy profile_avatars_read_linked
on storage.objects for select to authenticated
using (
  bucket_id = 'profile-avatars'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from public.friendships f
      where f.status <> 'blocked'
        and (
          (f.user_id = auth.uid() and f.friend_id::text = (storage.foldername(name))[1])
          or
          (f.friend_id = auth.uid() and f.user_id::text = (storage.foldername(name))[1])
        )
    )
  )
);

drop policy if exists profile_avatars_insert_own on storage.objects;
create policy profile_avatars_insert_own
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists profile_avatars_update_own on storage.objects;
create policy profile_avatars_update_own
on storage.objects for update to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists profile_avatars_delete_own on storage.objects;
create policy profile_avatars_delete_own
on storage.objects for delete to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- ==================== 0019_security_hardening.sql ====================
-- BBMate security hardening: close an unintended group-join policy and
-- remove public RPC access to trigger-only SECURITY DEFINER functions.
-- Keep the group_members_join policy, which requires an existing group member
-- or owner to add their own membership row.

drop policy if exists "Users join groups" on public.group_members;

-- This helper is called by the trusted profile-creation trigger. It is not an
-- application RPC and must not be callable by browser roles.
alter function public.generate_bbm_pin() set search_path = '';

revoke execute on function public.generate_bbm_pin() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.new_profile() from public, anon, authenticated;
revoke execute on function public.protect_profile_verification() from public, anon, authenticated;

-- Pin search_path for every remaining exposed SECURITY DEFINER RPC.
-- These functions retain their intended authenticated access; their bodies
-- enforce the caller's identity and ownership before returning or changing data.
alter function public.add_group_member(uuid,text) set search_path = '';
alter function public.can_view_group_member(uuid,uuid) set search_path = '';
alter function public.edit_message(uuid,text) set search_path = '';
alter function public.find_profile_by_email(text) set search_path = '';
alter function public.find_profile_by_pin(text) set search_path = '';
alter function public.get_my_bbm_pin() set search_path = '';
alter function public.mark_message_read(uuid) set search_path = '';
alter function public.retract_message(uuid) set search_path = '';

alter function public.protect_profile_verification() set search_path = '';

-- ==================== 0020_profile_status_text_permissions.sql ====================
-- Restore the profile personal-message field used by the BBMate profile and contact UI.
-- RLS still limits SELECT to the signed-in user and linked profiles, and UPDATE to the owner's row.
grant select (status_text), update (status_text) on table public.profiles to authenticated;

-- ==================== 0021_delivered_and_realtime.sql ====================
-- BBMate migration 0021: delivered status and realtime table publication.
create or replace function public.mark_message_delivered(p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_ids is null or cardinality(p_ids) = 0 then
    return;
  end if;
  if cardinality(p_ids) > 200 then
    raise exception 'too many ids';
  end if;
  update public.messages m
  set delivered_at = now()
  where m.id = any(p_ids)
    and m.recipient_id = auth.uid()
    and m.delivered_at is null;
end;
$$;

revoke all on function public.mark_message_delivered(uuid[]) from public, anon;
grant execute on function public.mark_message_delivered(uuid[]) to authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['friendships','message_reactions','status_posts','group_members'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;

-- ==================== 0022_group_chat_foreign_keys.sql ====================
-- BBMate migration 0022: align group membership and messages with chat_groups.
-- The original schema created legacy public.groups first, so CREATE TABLE IF NOT EXISTS
-- in migration 0004 did not replace the existing group_id foreign keys.

do $$
begin
  if exists (
    select 1 from public.group_members gm
    left join public.chat_groups cg on cg.id = gm.group_id
    where cg.id is null
  ) then
    raise exception 'Cannot retarget group_members: rows exist without a matching chat_groups record';
  end if;

  if exists (
    select 1 from public.group_messages gm
    left join public.chat_groups cg on cg.id = gm.group_id
    where cg.id is null
  ) then
    raise exception 'Cannot retarget group_messages: rows exist without a matching chat_groups record';
  end if;
end
$$;

alter table public.group_members
  drop constraint if exists group_members_group_id_fkey;
alter table public.group_members
  add constraint group_members_group_id_fkey
  foreign key (group_id) references public.chat_groups(id) on delete cascade;

alter table public.group_messages
  drop constraint if exists group_messages_group_id_fkey;
alter table public.group_messages
  add constraint group_messages_group_id_fkey
  foreign key (group_id) references public.chat_groups(id) on delete cascade;

-- ==================== 0023_group_picture_storage_access.sql ====================
-- BBMate migration 0023: allow group members to read the group pictures referenced in group messages.
drop policy if exists "group_picture_files_read_members" on storage.objects;
create policy "group_picture_files_read_members"
on storage.objects for select to authenticated
using (
  bucket_id = 'chat-attachments'
  and (storage.foldername(name))[2] = 'groups'
  and exists (
    select 1
    from public.group_messages gm
    join public.group_members viewer
      on viewer.group_id = gm.group_id
     and viewer.user_id = auth.uid()
    where gm.group_id::text = (storage.foldername(name))[3]
      and gm.sender_id::text = (storage.foldername(name))[1]
      and strpos(
        gm.body,
        '%22path%22%3A%22' || replace(name, '/', '%2F') || '%22'
      ) > 0
      and gm.body like 'BBMATE_PICTURE::%'
  )
);



-- ==================== 0024_message_type_ping.sql ====================
-- BBM Nostalgia migration 0024: persist native Ping events as a distinct message type.

alter table public.messages
  add column if not exists message_type text not null default 'text';

alter table public.messages
  add constraint messages_message_type_check
  check (message_type in ('text', 'ping'));



-- ==================== 0025_grant_profiles_pin_select.sql ====================
-- BBM Nostalgia migration 0025: allow authenticated role to read the pin column
-- on profiles, so the web UI can show a contact's PIN in their profile.
-- Row-level access is still restricted by the existing RLS policy
-- "profiles_read_linked": a row is only visible if it is the caller's own
-- profile, or an accepted (non-blocked) friendship exists between the caller
-- and that profile. This grant only lifts the column-level block; it does
-- not loosen row visibility.

grant select (pin) on public.profiles to authenticated;

commit;
