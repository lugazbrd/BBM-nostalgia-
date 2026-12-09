begin;

-- BBMate migration 0021: delivered receipts and realtime publication tables
create or replace function public.mark_message_delivered(p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_ids is null or cardinality(p_ids) = 0 then
    return;
  end if;
  if cardinality(p_ids) > 200 then
    raise exception 'too many ids';
  end if;
  update public.messages m
  set delivered_at = now()
  where m.id = any(p_ids)
    and m.recipient_id = auth.uid()
    and m.delivered_at is null;
end;
$$;

revoke all on function public.mark_message_delivered(uuid[]) from public, anon;
grant execute on function public.mark_message_delivered(uuid[]) to authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['friendships','message_reactions','status_posts','group_members'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;

commit;
