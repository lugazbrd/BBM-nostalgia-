-- BBMate upgrade for an existing database that has completed migration 0013.
-- Run once. Status updates become visible only to the owner and accepted contacts.
begin;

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

commit;
