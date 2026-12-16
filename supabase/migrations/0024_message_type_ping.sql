-- BBM Nostalgia migration 0024: persist native Ping events as a distinct message type.
begin;

alter table public.messages
  add column if not exists message_type text not null default 'text';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'messages_message_type_check'
      and conrelid = 'public.messages'::regclass
  ) then
    alter table public.messages
      add constraint messages_message_type_check
      check (message_type in ('text', 'ping')) not valid;
  end if;
end
$$;

alter table public.messages
  validate constraint messages_message_type_check;

commit;
