-- BBMate migration 0023: allow group members to read the group pictures referenced in group messages.
begin;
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
commit;
