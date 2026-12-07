-- BBM REWIND - MIGRATION 0005: PRIVATE CHAT ATTACHMENTS
begin;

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

commit;