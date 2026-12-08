-- BBMate upgrade for an existing database that has completed migration 0015.
-- Run once. Recipients can read only files linked to messages addressed to them.
begin;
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
        where m.attachment_path = storage.objects.name
          and m.sender_id::text = (storage.foldername(storage.objects.name))[1]
          and m.recipient_id = auth.uid()
      )
    )
  )
);

commit;
