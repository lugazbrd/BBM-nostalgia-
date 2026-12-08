-- BBMate migration 0011: least-privilege profile reads and message updates
begin;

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
grant insert(group_id,user_id,role) on public.group_members to authenticated;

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

commit;
