-- Apply only if migrations 0001-0018 are already installed.
begin;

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

-- Pin search_path for every remaining exposed SECURITY DEFINER RPC.
-- These functions retain their intended authenticated access; their bodies
-- enforce the caller's identity and ownership before returning or changing data.
alter function public.add_group_member(uuid,text) set search_path = '';
alter function public.can_view_group_member(uuid,uuid) set search_path = '';
alter function public.edit_message(uuid,text) set search_path = '';
alter function public.find_profile_by_email(text) set search_path = '';
alter function public.find_profile_by_pin(text) set search_path = '';
alter function public.get_my_bbm_pin() set search_path = '';
alter function public.mark_message_read(uuid) set search_path = '';
alter function public.retract_message(uuid) set search_path = '';
alter function public.protect_profile_verification() set search_path = '';

commit;
