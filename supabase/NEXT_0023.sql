-- BBMate migration 0023: allow only group members to read group-shared picture files.
-- Group uploads are stored under: <uploader UUID>/groups/<group UUID>/<filename>.
-- Access requires both a matching picture metadata message and current membership.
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
