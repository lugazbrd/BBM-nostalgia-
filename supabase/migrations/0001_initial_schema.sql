-- BBM Rewind initial Supabase schema
begin;
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  pin text unique,
  display_name text,
  avatar_url text,
  status text not null default 'Available',
  created_at timestamptz not null default now()
);

create or replace function public.new_profile()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.profiles(id,email,pin,display_name)
  values (
    new.id,
    new.email,
    upper(substr(replace(new.id::text,'-',''),1,8)),
    coalesce(nullif(split_part(coalesce(new.email,''),'@',1),''),'BBM User')
  )
  on conflict (id) do update set email=excluded.email;
  return new;
end;
$$;

-- Backfill profiles for accounts that existed before this migration.
insert into public.profiles(id,email,pin,display_name)
select
  u.id,
  u.email,
  upper(substr(replace(u.id::text,'-',''),1,8)),
  coalesce(nullif(split_part(coalesce(u.email,''),'@',1),''),'BBM User')
from auth.users u
on conflict (id) do update set email=excluded.email;

drop trigger if exists auth_user_profile on auth.users;
create trigger auth_user_profile after insert on auth.users
for each row execute function public.new_profile();

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  unique(user_id,friend_id),
  check(user_id <> friend_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check(sender_id <> recipient_id),
  check(body is null or char_length(body) <= 4000)
);

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.messages enable row level security;

grant select, update on public.profiles to authenticated;
grant select, insert, update on public.friendships to authenticated;
grant select, insert, update on public.messages to authenticated;
commit;
