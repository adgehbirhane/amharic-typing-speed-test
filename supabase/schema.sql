-- Shared services for አማርኛን እንጻፍ (typeamharic.netlify.app).
-- Run this whole file once in the Supabase SQL editor. It is safe to run again.
-- Nothing here is needed for the site to work: without Supabase it runs fully on the device.

-- ---------------------------------------------------------------------------
-- Daily reminders (web push)
-- People's browsers give a push "subscription" (an address and two keys). We keep it with
-- the hour they chose and their time zone. Nobody can read this table from the site:
-- the site can only add or remove its own subscription through the two functions below.

create table if not exists public.push_subscriptions (
  endpoint     text primary key,
  p256dh       text not null,
  auth         text not null,
  hour         smallint not null check (hour between 0 and 23),
  timezone     text not null,
  last_sent_on date,
  created_at   timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
-- No policies on purpose: the anon key cannot select, insert, update or delete rows directly.

create or replace function public.save_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_hour int, p_timezone text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 then
    raise exception 'invalid endpoint';
  end if;
  if p_hour < 0 or p_hour > 23 then
    raise exception 'invalid hour';
  end if;
  if not exists (select 1 from pg_timezone_names where name = p_timezone) then
    p_timezone := 'UTC';
  end if;
  insert into public.push_subscriptions (endpoint, p256dh, auth, hour, timezone)
  values (p_endpoint, left(p_p256dh, 200), left(p_auth, 100), p_hour, p_timezone)
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, hour = excluded.hour, timezone = excluded.timezone;
end;
$$;

create or replace function public.delete_push_subscription(p_endpoint text) returns void
language sql security definer set search_path = public as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;

revoke all on function public.save_push_subscription(text, text, text, int, text) from public;
revoke all on function public.delete_push_subscription(text) from public;
grant execute on function public.save_push_subscription(text, text, text, int, text) to anon, authenticated;
grant execute on function public.delete_push_subscription(text) to anon, authenticated;

-- Subscriptions due now: their chosen hour has come in their own time zone and they had
-- no reminder yet today. Used by the send-reminders Edge Function (service role only).
create or replace function public.due_push_subscriptions()
returns setof public.push_subscriptions
language sql security definer set search_path = public as $$
  select * from public.push_subscriptions
  where extract(hour from now() at time zone timezone) = hour
    and (last_sent_on is null or last_sent_on < (now() at time zone timezone)::date);
$$;
revoke all on function public.due_push_subscriptions() from public, anon, authenticated;
