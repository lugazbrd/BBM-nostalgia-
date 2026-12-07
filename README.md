# BBM Rewind

Mobile-first nostalgic messenger web app using Supabase Auth, Postgres and Realtime.

## Setup
1. Create a Supabase project.
2. In SQL Editor run the schema below.
3. Set project URL and publishable/anon key in config.js (publishable key is intended for client use; never put service_role here).
4. Deploy the repository to a static host (GitHub Pages, Netlify, Cloudflare Pages). Use HTTPS.

## Initial schema (starter; review and harden policies before production)
```sql
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,email text unique,pin text unique,display_name text,avatar_url text,status text default 'Available',created_at timestamptz default now());
create function public.new_profile() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id,email,pin,display_name) values(new.id,new.email,upper(substr(replace(new.id::text,'-',''),1,8)),split_part(new.email,'@',1)); return new; end $$;
create trigger auth_user_profile after insert on auth.users for each row execute function public.new_profile();
create table public.friendships(id uuid primary key default gen_random_uuid(),user_id uuid references profiles(id) on delete cascade,friend_id uuid references profiles(id) on delete cascade,status text default 'pending' check(status in ('pending','accepted','blocked')),created_at timestamptz default now(),unique(user_id,friend_id),check(user_id<>friend_id));
create table public.messages(id uuid primary key default gen_random_uuid(),sender_id uuid references profiles(id) on delete cascade,recipient_id uuid references profiles(id) on delete cascade,body text,created_at timestamptz default now(),read_at timestamptz,check(sender_id<>recipient_id));
alter table profiles enable row level security;
alter table friendships enable row level security;
alter table messages enable row level security;
create policy "profile signed-in read" on profiles for select to authenticated using(true);
create policy "profile self update" on profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy "friendship participants read" on friendships for select to authenticated using(user_id=auth.uid() or friend_id=auth.uid());
create policy "request self" on friendships for insert to authenticated with check(user_id=auth.uid());
create policy "participants update friendship" on friendships for update to authenticated using(user_id=auth.uid() or friend_id=auth.uid()) with check(user_id=auth.uid() or friend_id=auth.uid());
create policy "messages participants read" on messages for select to authenticated using(sender_id=auth.uid() or recipient_id=auth.uid());
create policy "sender inserts" on messages for insert to authenticated with check(sender_id=auth.uid());
create policy "recipient read receipt" on messages for update to authenticated using(recipient_id=auth.uid()) with check(recipient_id=auth.uid());
alter publication supabase_realtime add table messages;
```

## Current scope
This commit is an initial working foundation (auth, profiles/PIN, friend request table, direct text chat and realtime hook, PWA shell). It is **not yet the promised full BBM feature set**: group chats, media/voice/location, status/feed, stickers, delivery/read UI, moderation and production-grade policies still require implementation. Do not market it as complete.
