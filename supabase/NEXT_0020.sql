-- Apply only if migrations 0001-0019 are already installed.
begin;

-- Exact upgrade copy of migration 0020_profile_status_text_permissions.sql.
grant select (status_text), update (status_text) on table public.profiles to authenticated;

commit;
