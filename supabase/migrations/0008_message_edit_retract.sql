-- BBM REWIND - MIGRATION 0008: EDIT AND RETRACT PRIVATE MESSAGES
begin;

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

commit;
