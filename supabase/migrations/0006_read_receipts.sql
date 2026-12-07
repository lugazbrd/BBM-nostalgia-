-- BBM REWIND - MIGRATION 0006: MESSAGE READ RECEIPTS
begin;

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

commit;
