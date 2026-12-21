-- BBM Nostalgia migration 0022: automatically connect every account to the verified owner.
-- The single profile with is_verified=true is the project owner. No owner UUID,
-- frontend secret, or separate settings table is needed.

begin;

-- This project reserves the blue verification mark for one owner account.
create unique index if not exists profiles_single_verified_owner_idx
  on public.profiles ((is_verified))
  where is_verified is true;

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
  select p.id
    into v_owner_id
    from public.profiles p
   where p.is_verified is true
   limit 1;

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

-- Keep the owner and new account contact lists live without a manual refresh.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'friendships'
  ) then
    alter publication supabase_realtime add table public.friendships;
  end if;
end $$;

-- Backfill accounts that already existed before this migration.
do $$
declare r record;
begin
  for r in select id from public.profiles loop
    perform public.ensure_owner_friendship(r.id);
  end loop;
end $$;

commit;
