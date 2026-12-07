-- BBM REWIND - MIGRATION 0009: MESSAGE REACTIONS
begin;

create table if not exists public.message_reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.messages(id) on delete cascade,
  group_message_id uuid references public.group_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','😮','😢','🔥','👏','🙏')),
  created_at timestamptz not null default now(),
  constraint message_reactions_one_target check (
    (message_id is not null and group_message_id is null)
    or (message_id is null and group_message_id is not null)
  )
);

create unique index if not exists message_reactions_private_user_unique
  on public.message_reactions(message_id,user_id) where message_id is not null;
create unique index if not exists message_reactions_group_user_unique
  on public.message_reactions(group_message_id,user_id) where group_message_id is not null;
create index if not exists message_reactions_private_message_idx on public.message_reactions(message_id);
create index if not exists message_reactions_group_message_idx on public.message_reactions(group_message_id);

alter table public.message_reactions enable row level security;

drop policy if exists "reactions_read_visible_messages" on public.message_reactions;
create policy "reactions_read_visible_messages" on public.message_reactions
for select to authenticated using (
  (message_id is not null and exists (
    select 1 from public.messages m
    where m.id=message_id and (m.sender_id=auth.uid() or m.recipient_id=auth.uid())
  ))
  or
  (group_message_id is not null and exists (
    select 1 from public.group_messages gm
    join public.group_members gmem on gmem.group_id=gm.group_id
    where gm.id=group_message_id and gmem.user_id=auth.uid()
  ))
);

drop policy if exists "reactions_insert_own_visible_messages" on public.message_reactions;
create policy "reactions_insert_own_visible_messages" on public.message_reactions
for insert to authenticated with check (
  user_id=auth.uid() and (
    (message_id is not null and exists (
      select 1 from public.messages m
      where m.id=message_id and (m.sender_id=auth.uid() or m.recipient_id=auth.uid())
    ))
    or
    (group_message_id is not null and exists (
      select 1 from public.group_messages gm
      join public.group_members gmem on gmem.group_id=gm.group_id
      where gm.id=group_message_id and gmem.user_id=auth.uid()
    ))
  )
);

drop policy if exists "reactions_delete_own" on public.message_reactions;
create policy "reactions_delete_own" on public.message_reactions
for delete to authenticated using (user_id=auth.uid());

grant select,insert,delete on public.message_reactions to authenticated;

commit;
