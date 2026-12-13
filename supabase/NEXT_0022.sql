begin;
-- BBMate migration 0022: align group membership and messages with chat_groups.
-- The original schema created legacy public.groups first, so CREATE TABLE IF NOT EXISTS
-- in migration 0004 did not replace the existing group_id foreign keys.

do $$
begin
  if exists (
    select 1 from public.group_members gm
    left join public.chat_groups cg on cg.id = gm.group_id
    where cg.id is null
  ) then
    raise exception 'Cannot retarget group_members: rows exist without a matching chat_groups record';
  end if;

  if exists (
    select 1 from public.group_messages gm
    left join public.chat_groups cg on cg.id = gm.group_id
    where cg.id is null
  ) then
    raise exception 'Cannot retarget group_messages: rows exist without a matching chat_groups record';
  end if;
end
$$;

alter table public.group_members
  drop constraint if exists group_members_group_id_fkey;
alter table public.group_members
  add constraint group_members_group_id_fkey
  foreign key (group_id) references public.chat_groups(id) on delete cascade;

alter table public.group_messages
  drop constraint if exists group_messages_group_id_fkey;
alter table public.group_messages
  add constraint group_messages_group_id_fkey
  foreign key (group_id) references public.chat_groups(id) on delete cascade;

commit;
