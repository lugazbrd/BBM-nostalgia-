-- BBM Nostalgia migration 0024: persist native Ping events as a distinct message type.
begin;

alter table public.messages
  add column if not exists message_type text not null default 'text';

alter table public.messages
  add constraint messages_message_type_check
  check (message_type in ('text', 'ping'));

commit;
