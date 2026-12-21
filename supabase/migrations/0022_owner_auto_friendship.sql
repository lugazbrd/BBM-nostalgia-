-- BBM Nostalgia migration 0022: automatic owner contact for new accounts.
-- This migration is additive. It does NOT choose or guess the owner's UUID.
-- After applying, set project_settings.owner_user_id using the SQL snippet in
-- OWNER_BADGE.md. The setup snippet also backfills existing accounts.

begin;

create table if not exists public.project_settings (
  setting_key text primary key,
  setting_value text not null,
  updated_at timestamptz not null default now()
);

alter table public.project_settings enable row level security;
revoke all on public.project_settings from public, anon, authenticated;

create or replace function public.ensure_owner_friendship(p_new_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner_id uuid;
  v_existing_id uuid;
  v_existing_status text;
begin
  select setting_value::uuid
    into v_owner_id
    from public.project_settings
   where setting_key = 'owner_user_id';

  if v_owner_id is null or p_new_user_id is null or p_new_user_id = v_owner_id then
    return;
  end if;

  select f.id, f.status
    into v_existing_id, v_existing_status
    from public.friendships f
   where (f.user_id = v_owner_id and f.friend_id = p_new_user_id)
      or (f.user_id = p_new_user_id and f.friend_id = v_owner_id)
   order by case when f.status = 'blocked' then 0 else 1 end
   limit 1;

  -- Never override an explicit block.
  if v_existing_status = 'blocked' then
    return;
  end if;

  if v_existing_id is not null then
    update public.friendships
       set status = 'accepted'
     where id = v_existing_id;
  else
    insert into public.friendships(user_id, friend_id, status)
    values (v_owner_id, p_new_user_id, 'accepted')
    on conflict (user_id, friend_id) do nothing;
  end if;
end;
$$;

revoke all on function public.ensure_owner_friendship(uuid) from public, anon, authenticated;

create or replace function public.handle_new_profile_owner_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.ensure_owner_friendship(new.id);
  return new;
end;
$$;

revoke all on function public.handle_new_profile_owner_friendship() from public, anon, authenticated;

drop trigger if exists profile_auto_owner_friendship on public.profiles;
create trigger profile_auto_owner_friendship
after insert on public.profiles
for each row execute function public.handle_new_profile_owner_friendship();

do $
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'friendships'
  ) then
    alter publication supabase_realtime add table public.friendships;
  end if;
end $;

commit;

-- ONE-TIME OWNER SETUP (run in Supabase SQL Editor after applying this migration):
-- Replace the UUID with the owner's real auth.users.id. Never put it in frontend JS.
--
-- insert into public.project_settings(setting_key, setting_value)
-- values ('owner_user_id', 'YOUR_OWNER_AUTH_USER_UUID')
-- on conflict (setting_key) do update
-- set setting_value = excluded.setting_value, updated_at = now();
--
-- update public.profiles
-- set is_verified = true
-- where id = 'YOUR_OWNER_AUTH_USER_UUID';
--
-- Backfill all accounts that already existed before this setting was configured:
-- do $$
-- declare r record;
-- begin
--   for r in select id from public.profiles loop
--     perform public.ensure_owner_friendship(r.id);
--   end loop;
-- end $$;
