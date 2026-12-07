-- BBM Rewind: tighten profile privacy and friend-request permissions.
-- Apply after 0001 schema and 0002 owner badge migration.
begin;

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

commit;
