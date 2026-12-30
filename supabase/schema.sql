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

-- ---------------------------------------------------------------------------
-- Shared daily challenge leaderboard
-- Each browser signs in anonymously (Authentication → Sign In / Providers →
-- "Allow anonymous sign-ins"), so every person has a private user id. The first score of
-- a day is the official one; later attempts do not replace it.

create table if not exists public.daily_scores (
  day        date not null,
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 2 and 20),
  wpm        smallint not null check (wpm between 1 and 250),
  accuracy   smallint not null check (accuracy between 0 and 100),
  created_at timestamptz not null default now(),
  primary key (day, user_id)
);
create index if not exists daily_scores_rank on public.daily_scores (day, wpm desc, created_at);

alter table public.daily_scores enable row level security;

-- Anyone may read the board. Writing goes only through submit_daily_score below.
drop policy if exists "daily scores are public" on public.daily_scores;
create policy "daily scores are public" on public.daily_scores for select to anon, authenticated using (true);

create or replace function public.submit_daily_score(p_day date, p_wpm int, p_accuracy int, p_name text)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(btrim(regexp_replace(p_name, '\s+', ' ', 'g')), 20);
begin
  if auth.uid() is null then
    raise exception 'sign in first';
  end if;
  -- Only today's challenge, allowing for time zones from UTC-12 to UTC+14.
  if p_day < (now() at time zone 'UTC')::date - 1 or p_day > (now() at time zone 'UTC')::date + 1 then
    raise exception 'not today''s challenge';
  end if;
  if p_wpm < 1 or p_wpm > 250 or p_accuracy < 0 or p_accuracy > 100 then
    raise exception 'impossible score';
  end if;
  if char_length(v_name) < 2 or v_name ~* '(https?:|www\.)' then
    raise exception 'invalid name';
  end if;
  insert into public.daily_scores (day, user_id, name, wpm, accuracy)
  values (p_day, auth.uid(), v_name, p_wpm, p_accuracy)
  on conflict (day, user_id) do nothing;
end;
$$;
revoke all on function public.submit_daily_score(date, int, int, text) from public, anon;
grant execute on function public.submit_daily_score(date, int, int, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Live races
-- Races use Supabase Realtime channels (presence + broadcast). Nothing is stored, so no
-- table is needed. Keep "Realtime" enabled for the project (it is on by default).
