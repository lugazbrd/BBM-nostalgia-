-- BBMate migration 0010: tighten group message membership checks
-- Fixes an ambiguous outer-column reference in the original group message
-- INSERT policy. Each sender must be a member of the exact target group.
begin;

drop policy if exists "group_messages_member_send" on public.group_messages;

create policy "group_messages_member_send" on public.group_messages
for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1
    from public.group_members gm
    where gm.group_id = public.group_messages.group_id
      and gm.user_id = auth.uid()
  )
);

commit;
