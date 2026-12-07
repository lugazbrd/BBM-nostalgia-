-- BBM REWIND - MIGRATION 0007: GROUP MEMBER INVITES
begin;

create or replace function public.add_group_member(p_group_id uuid,p_email text)
returns void
language plpgsql
security definer
set search_path=public
as $$
declare
  target_id uuid;
  can_invite boolean;
begin
  select exists(
    select 1 from public.chat_groups g
    where g.id=p_group_id and g.owner_id=auth.uid()
  ) or exists(
    select 1 from public.group_members gm
    where gm.group_id=p_group_id and gm.user_id=auth.uid()
      and gm.role in ('owner','admin')
  ) into can_invite;

  if not can_invite then
    raise exception 'Only group owners and admins can invite members';
  end if;

  select id into target_id
  from public.profiles
  where lower(email)=lower(trim(p_email));

  if target_id is null then
    raise exception 'No account found for that email';
  end if;

  insert into public.group_members(group_id,user_id,role)
  values(p_group_id,target_id,'member')
  on conflict(group_id,user_id) do nothing;
end;
$$;

revoke all on function public.add_group_member(uuid,text) from public;
grant execute on function public.add_group_member(uuid,text) to authenticated;

commit;
