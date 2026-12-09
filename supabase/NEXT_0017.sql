-- Apply only if migrations 0001-0016 are already installed.
begin;

-- BBMate migration 0017: reliable friend lookup by email or PIN

-- Read the canonical email from Supabase Auth rather than relying on a
-- potentially stale profiles.email copy.
drop function if exists public.find_profile_by_email(text);
create function public.find_profile_by_email(p_email text)
returns table(id uuid)
language sql
security definer
set search_path=public
stable
as $bbmate$
  select p.id
  from auth.users u
  join public.profiles p on p.id=u.id
  where lower(u.email)=lower(trim(p_email))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$bbmate$;

revoke all on function public.find_profile_by_email(text) from public;
grant execute on function public.find_profile_by_email(text) to authenticated;

-- PIN lookup returns only the account ID; PINs and email addresses stay private.
create or replace function public.find_profile_by_pin(p_pin text)
returns table(id uuid)
language sql
security definer
set search_path=public
stable
as $bbmate$
  select p.id
  from public.profiles p
  where upper(p.pin)=upper(trim(p_pin))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$bbmate$;

revoke all on function public.find_profile_by_pin(text) from public;
grant execute on function public.find_profile_by_pin(text) to authenticated;

commit;
