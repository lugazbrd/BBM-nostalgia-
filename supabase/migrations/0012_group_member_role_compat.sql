-- BBMate migration 0012: restore group member role metadata when absent
begin;

alter table public.group_members
  add column if not exists role text not null default 'member'
  check (role in ('owner','admin','member'));

commit;
