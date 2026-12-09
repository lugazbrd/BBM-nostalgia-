-- Apply only if migrations 0001-0019 are already installed.
begin;

-- Restore the profile personal-message field used by the BBMate profile and contact UI.
-- RLS still limits SELECT to the signed-in user and linked profiles, and UPDATE to the owner's row.
grant select (status_text), update (status_text) on table public.profiles to authenticated;

commit;
