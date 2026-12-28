-- BBM Nostalgia migration 0025: allow authenticated role to read the pin column
-- on profiles, so the web UI can show a contact's PIN in their profile.
-- Row-level access is still restricted by the existing RLS policy
-- "profiles_read_linked": a row is only visible if it is the caller's own
-- profile, or an accepted (non-blocked) friendship exists between the caller
-- and that profile. This grant only lifts the column-level block; it does
-- not loosen row visibility.
begin;

grant select (pin) on public.profiles to authenticated;

commit;
