-- BBMate upgrade for an existing database that has completed migration 0012.
-- Run once. Returns only the signed-in user's own BBMate PIN.
begin;

-- BBMate migration 0013: expose only the authenticated user's own PIN
create or replace function public.get_my_bbm_pin()
returns text
language sql
security definer
set search_path=public
stable
as $$
  select p.pin
  from public.profiles p
  where p.id = auth.uid()
  limit 1;
$$;

revoke all on function public.get_my_bbm_pin() from public;
grant execute on function public.get_my_bbm_pin() to authenticated;

commit;
