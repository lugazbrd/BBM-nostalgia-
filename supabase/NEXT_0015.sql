-- BBMate upgrade for an existing database that has completed migration 0014.
-- Run once. Profile email addresses are no longer readable by linked accounts.
begin;
-- BBMate migration 0015: keep profile email addresses private from linked accounts

-- Email is used internally for account lookup and group invitations, but
-- should not be exposed by ordinary profile reads to contacts or group peers.
revoke select (email) on public.profiles from authenticated;

-- The browser only needs the matched account ID to send a contact request.
drop function if exists public.find_profile_by_email(text);
create function public.find_profile_by_email(p_email text)
returns table(id uuid,display_name text)
language sql
security definer
set search_path=public
stable
as $bbmate$
  select p.id,p.display_name
  from public.profiles p
  where lower(p.email)=lower(trim(p_email))
    and auth.uid() is not null
    and p.id<>auth.uid()
  limit 1;
$bbmate$;

revoke all on function public.find_profile_by_email(text) from public;
grant execute on function public.find_profile_by_email(text) to authenticated;

commit;
