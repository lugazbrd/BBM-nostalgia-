-- BBMate security hardening: close an unintended group-join policy and
-- remove public RPC access to trigger-only SECURITY DEFINER functions.
-- Keep the group_members_join policy, which requires an existing group member
-- or owner to add their own membership row.

drop policy if exists "Users join groups" on public.group_members;

-- This helper is called by the trusted profile-creation trigger. It is not an
-- application RPC and must not be callable by browser roles.
alter function public.generate_bbm_pin() set search_path = '';

revoke execute on function public.generate_bbm_pin() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.new_profile() from public, anon, authenticated;
revoke execute on function public.protect_profile_verification() from public, anon, authenticated;
