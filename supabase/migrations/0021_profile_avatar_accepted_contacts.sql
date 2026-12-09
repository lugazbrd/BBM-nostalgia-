-- Restrict private profile-avatar reads to the owner and accepted contacts.
-- The schema's friendships.status also represents blocks; explicitly deny either-direction
-- blocked relationship so an accepted row cannot override a block row.
begin;

drop policy if exists profile_avatars_read_linked on storage.objects;
create policy profile_avatars_read_linked
on storage.objects for select to authenticated
using (
  bucket_id = 'profile-avatars'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or (
      exists (
        select 1
        from public.friendships f
        where f.status = 'accepted'
          and (
            (f.user_id = auth.uid() and f.friend_id::text = (storage.foldername(name))[1])
            or
            (f.friend_id = auth.uid() and f.user_id::text = (storage.foldername(name))[1])
          )
      )
      and not exists (
        select 1
        from public.friendships b
        where b.status = 'blocked'
          and (
            (b.user_id = auth.uid() and b.friend_id::text = (storage.foldername(name))[1])
            or
            (b.friend_id = auth.uid() and b.user_id::text = (storage.foldername(name))[1])
          )
      )
    )
  )
);

commit;
