-- BBMate upgrade for an existing database that has completed 0011.
-- Run once. Safe if group_members.role already exists.
begin;

alter table public.group_members
  add column if not exists role text not null default 'member'
  check (role in ('owner','admin','member'));

commit;
