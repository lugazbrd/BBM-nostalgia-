-- BBM Rewind: owner verification badge
-- Run in Supabase SQL Editor after the profiles table exists.
alter table public.profiles
  add column if not exists is_verified boolean not null default false;

create or replace function public.protect_profile_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Authenticated users may not grant or remove verification themselves.
  -- Supabase SQL Editor/admin operations run without an end-user auth.uid().
  if auth.uid() is not null and new.is_verified is distinct from old.is_verified then
    raise exception 'Verification status can only be changed by the project owner';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_verification on public.profiles;
create trigger protect_profile_verification
before update on public.profiles
for each row execute function public.protect_profile_verification();

-- OWNER ACTIVATION:
-- 1) Register/login with the owner's account.
-- 2) Find its UUID in Supabase Dashboard > Authentication > Users.
-- 3) Replace YOUR_OWNER_USER_UUID below and run this statement in SQL Editor:
-- update public.profiles set is_verified = true where id = 'YOUR_OWNER_USER_UUID';
--
-- Do not expose service_role keys in frontend code.
