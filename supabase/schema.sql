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
-- Added later: how long the attempt took and how many letters were right, so the speed can be checked.
alter table public.daily_scores add column if not exists elapsed_ms integer;
alter table public.daily_scores add column if not exists chars integer;
alter table public.daily_scores drop constraint if exists daily_scores_plausible;
alter table public.daily_scores add constraint daily_scores_plausible check (
  elapsed_ms is null or (
    elapsed_ms between 5000 and 3600000
    and chars between 10 and 5000
    -- No more than 1,250 correct letters a minute: the fastest human typists.
    and chars * 60000.0 / elapsed_ms <= 1250
    -- Every Amharic word is at least one letter and a space, so words a minute
    -- cannot be more than half of letters a minute (a little slack for rounding).
    and wpm <= chars * 60000.0 / elapsed_ms / 2 + 2
  )
) not valid;
create index if not exists daily_scores_rank on public.daily_scores (day, wpm desc, created_at);

alter table public.daily_scores enable row level security;

-- Anyone may read the board. Writing goes only through submit_daily_score below:
-- no insert, update or delete policy exists, so a score cannot be changed once sent.
drop policy if exists "daily scores are public" on public.daily_scores;
create policy "daily scores are public" on public.daily_scores for select to anon, authenticated using (true);

drop function if exists public.submit_daily_score(date, int, int, text);
create or replace function public.submit_daily_score(
  p_day date, p_wpm int, p_accuracy int, p_elapsed_ms int, p_chars int, p_name text
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 20);
  v_cpm numeric;
begin
  if auth.uid() is null then
    raise exception 'sign in first';
  end if;
  -- Only today's challenge, allowing for time zones from UTC-12 to UTC+14.
  if p_day < (now() at time zone 'UTC')::date - 1 or p_day > (now() at time zone 'UTC')::date + 1 then
    raise exception 'not today''s challenge';
  end if;
  if p_wpm is null or p_wpm < 1 or p_wpm > 250 or p_accuracy is null or p_accuracy < 0 or p_accuracy > 100 then
    raise exception 'impossible score';
  end if;
  if p_elapsed_ms is null or p_elapsed_ms < 5000 or p_elapsed_ms > 3600000 or p_chars is null or p_chars < 10 or p_chars > 5000 then
    raise exception 'impossible attempt';
  end if;
  v_cpm := p_chars * 60000.0 / p_elapsed_ms;
  if v_cpm > 1250 or p_wpm > v_cpm / 2 + 2 then
    raise exception 'faster than a person can type';
  end if;
  if char_length(v_name) < 2 or v_name ~* '(https?:|www\.|\.(com|net|org|et)\M)' then
    raise exception 'invalid name';
  end if;
  insert into public.daily_scores (day, user_id, name, wpm, accuracy, elapsed_ms, chars)
  values (p_day, auth.uid(), v_name, p_wpm, p_accuracy, p_elapsed_ms, p_chars)
  on conflict (day, user_id) do nothing;
end;
$$;
revoke all on function public.submit_daily_score(date, int, int, int, int, text) from public, anon;
grant execute on function public.submit_daily_score(date, int, int, int, int, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Live races
-- Races use Supabase Realtime channels (presence + broadcast). Nothing is stored, so no
-- table is needed. Keep "Realtime" enabled for the project (it is on by default).

-- ---------------------------------------------------------------------------
-- Speed test leaderboard (15, 30 and 60 second tests, medium and hard, daily and all-time)
-- Each language, length and difficulty has its own board, and each person's best result is
-- ranked. A result is ranked with more than 85% accuracy and more than 30 WPM in Amharic or 40 WPM in English (see
-- speed_rank_ok below). People sign in anonymously, as for the daily board above.

create table if not exists public.speed_scores (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 2 and 20),
  language    text not null check (language in ('amharic', 'english')),
  seconds     smallint not null check (seconds in (15, 30, 60)),
  difficulty  text not null default 'medium' check (difficulty in ('medium', 'hard')),
  wpm         smallint not null check (wpm between 1 and 250),
  raw         smallint not null check (raw between 0 and 300),
  accuracy    numeric(5, 2) not null check (accuracy between 0 and 100),
  consistency numeric(5, 2) not null check (consistency between 0 and 100),
  chars       integer not null check (chars between 1 and 5000),
  created_at  timestamptz not null default now()
);
-- Databases made before 30 second tests and difficulties were ranked: add the column and widen the
-- checks. The ranking rules themselves live in speed_rank_ok, so older results that no longer
-- meet them are kept but not shown.
alter table public.speed_scores add column if not exists difficulty text not null default 'medium';
alter table public.speed_scores drop constraint if exists speed_scores_difficulty_check;
alter table public.speed_scores add constraint speed_scores_difficulty_check check (difficulty in ('medium', 'hard'));
alter table public.speed_scores drop constraint if exists speed_scores_seconds_check;
alter table public.speed_scores add constraint speed_scores_seconds_check check (seconds in (15, 30, 60));
alter table public.speed_scores drop constraint if exists speed_scores_accuracy_check;
alter table public.speed_scores add constraint speed_scores_accuracy_check check (accuracy between 0 and 100);

drop index if exists public.speed_scores_board;
create index if not exists speed_scores_board_v2 on public.speed_scores (language, seconds, difficulty, wpm desc, created_at);
create index if not exists speed_scores_user on public.speed_scores (user_id, created_at desc);

alter table public.speed_scores enable row level security;
-- No policies: nobody reads or writes the table directly. The functions below are the only way in,
-- so names are shown but user ids never leave the database.

-- The ranking bar: more than 85% accuracy, and more than 30 WPM in Amharic or 40 WPM in English. To change it, edit this function
-- (and MIN_RANKED_ACCURACY and MIN_RANKED_WPM in src/lib/speedLeaderboard.ts) and run this file again.
create or replace function public.speed_rank_ok(p_language text, p_wpm numeric, p_accuracy numeric)
returns boolean
language sql immutable set search_path = public as $$
  select p_accuracy > 85 and p_wpm > case p_language when 'amharic' then 30 else 40 end;
$$;

-- The older version without a difficulty is replaced; results from apps that still call it
-- without one count as medium.
drop function if exists public.submit_speed_score(text, int, int, int, numeric, numeric, int, text);
create or replace function public.submit_speed_score(
  p_language text, p_seconds int, p_wpm int, p_raw int, p_accuracy numeric, p_consistency numeric, p_chars int, p_name text,
  p_difficulty text default 'medium'
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 20);
  v_cpm numeric;
begin
  if auth.uid() is null then
    raise exception 'sign in first';
  end if;
  if p_language not in ('amharic', 'english') or p_seconds not in (15, 30, 60)
     or coalesce(p_difficulty, 'medium') not in ('medium', 'hard') then
    raise exception 'not a ranked test';
  end if;
  if p_wpm is null or p_wpm < 1 or p_wpm > 250 or p_raw is null or p_raw < 0 or p_raw > 300
     or p_accuracy is null or p_accuracy < 0 or p_accuracy > 100 or p_consistency is null or p_consistency < 0 or p_consistency > 100
     or p_chars is null or p_chars < 1 or p_chars > 5000 then
    raise exception 'impossible score';
  end if;
  if not public.speed_rank_ok(p_language, p_wpm, p_accuracy) then
    raise exception 'below the ranking bar';
  end if;
  v_cpm := p_chars * 60.0 / p_seconds;
  -- No more than 1,250 correct letters a minute, and words a minute that fit the letters typed:
  -- an Amharic word is at least a letter and a space; an English word is five characters.
  -- Raw speed is compared only in English: in Amharic it is worked out from the passage's average
  -- word length, so a run of short words can honestly put the real word count above it.
  if v_cpm > 1250
     or (p_language = 'amharic' and p_wpm > v_cpm / 2 + 2)
     or (p_language = 'english' and p_wpm > v_cpm / 4 + 2)
     or (p_language = 'english' and p_raw + 5 < p_wpm) then
    raise exception 'faster than a person can type';
  end if;
  if char_length(v_name) < 2 or v_name ~* '(https?:|www\.|\.(com|net|org|et)\M)' then
    raise exception 'invalid name';
  end if;
  -- A timed test takes at least its own length: no more than one result per 10 seconds.
  if exists (select 1 from public.speed_scores where user_id = auth.uid() and created_at > now() - interval '10 seconds') then
    raise exception 'too many results';
  end if;
  insert into public.speed_scores (user_id, name, language, seconds, difficulty, wpm, raw, accuracy, consistency, chars)
  values (auth.uid(), v_name, p_language, p_seconds, coalesce(p_difficulty, 'medium'), p_wpm, p_raw, p_accuracy, p_consistency, p_chars);
end;
$$;
revoke all on function public.submit_speed_score(text, int, int, int, numeric, numeric, int, text, text) from public, anon;
grant execute on function public.submit_speed_score(text, int, int, int, numeric, numeric, int, text, text) to authenticated;

-- The board itself (speed_board and speed_board_size) is defined after the profiles table below,
-- because it shows each account's chosen name and photo.

-- ---------------------------------------------------------------------------
-- Accounts: progress kept in sync across devices
-- People sign in with an emailed link (and Google, if you turn it on). Each account has one
-- row holding its progress; only that person can read or change it. Anonymous sessions
-- (used for the leaderboards) cannot use this table.

create table if not exists public.user_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint user_progress_size check (pg_column_size(data) < 2000000)
);

alter table public.user_progress enable row level security;

drop policy if exists "own progress: read" on public.user_progress;
drop policy if exists "own progress: add" on public.user_progress;
drop policy if exists "own progress: change" on public.user_progress;
drop policy if exists "own progress: delete" on public.user_progress;
create policy "own progress: read" on public.user_progress for select to authenticated
  using (user_id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);
create policy "own progress: add" on public.user_progress for insert to authenticated
  with check (user_id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);
create policy "own progress: change" on public.user_progress for update to authenticated
  using (user_id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false)
  with check (user_id = auth.uid());
create policy "own progress: delete" on public.user_progress for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, update, delete on public.user_progress to authenticated;

-- Deleting an account: a signed-in person can delete their own account and everything kept
-- for it (synced progress and leaderboard results go with it, through "on delete cascade").
-- Anonymous leaderboard sessions cannot call it.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------------------------
-- Public profiles: the name and photo shown on leaderboards, and whether to be shown at all
-- One row per signed-in account. Only its owner can read or change it; the leaderboard
-- functions below read it for everyone. Leaving it out keeps a person shown, under the name
-- they typed with their result.

create table if not exists public.profiles (
  user_id             uuid primary key references auth.users (id) on delete cascade,
  display_name        text check (display_name is null or char_length(display_name) between 2 and 20),
  avatar_url          text check (avatar_url is null or (avatar_url ~ '^https://' and char_length(avatar_url) <= 500)),
  show_on_leaderboard boolean not null default true,
  updated_at          timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "own profile: read" on public.profiles;
drop policy if exists "own profile: add" on public.profiles;
drop policy if exists "own profile: change" on public.profiles;
create policy "own profile: read" on public.profiles for select to authenticated
  using (user_id = auth.uid());
create policy "own profile: add" on public.profiles for insert to authenticated
  with check (user_id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
    and (display_name is null or display_name !~* '(https?:|www\.|\.(com|net|org|et)\M)'));
create policy "own profile: change" on public.profiles for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and (display_name is null or display_name !~* '(https?:|www\.|\.(com|net|org|et)\M)'));

grant select, insert, update on public.profiles to authenticated;

-- Each person's best result for the board, ranked. p_period is 'daily' (today, UTC) or 'alltime'.
-- It shows the account's name and photo and leaves out anyone who chose not to be shown.
-- Older versions returned fewer columns, so the function is dropped first.
drop function if exists public.speed_board(text, int, text, int);
drop function if exists public.speed_board(text, int, text, int, text);
create function public.speed_board(p_language text, p_seconds int, p_period text, p_limit int default 20, p_difficulty text default 'medium')
returns table (rank bigint, name text, wpm smallint, raw smallint, accuracy numeric, consistency numeric, created_at timestamptz, mine boolean, avatar_url text)
language sql stable security definer set search_path = public as $$
  with best as (
    select distinct on (s.user_id) s.*, p.display_name, p.avatar_url as photo
    from public.speed_scores s
    left join public.profiles p on p.user_id = s.user_id
    where s.language = p_language and s.seconds = p_seconds and s.difficulty = p_difficulty
      and public.speed_rank_ok(s.language, s.wpm, s.accuracy)
      and coalesce(p.show_on_leaderboard, true)
      and (p_period = 'alltime' or s.created_at >= date_trunc('day', now() at time zone 'UTC') at time zone 'UTC')
    order by s.user_id, s.wpm desc, s.accuracy desc, s.created_at
  ), ranked as (
    select rank() over (order by b.wpm desc, b.accuracy desc, b.created_at) as rank, b.*
    from best b
  )
  select r.rank, coalesce(r.display_name, r.name), r.wpm, r.raw, r.accuracy, r.consistency, r.created_at,
         coalesce(r.user_id = auth.uid(), false), r.photo
  from ranked r
  where r.rank <= least(greatest(p_limit, 1), 100) or r.user_id = auth.uid()
  order by r.rank;
$$;
grant execute on function public.speed_board(text, int, text, int, text) to anon, authenticated;

drop function if exists public.speed_board_size(text, int, text);
create or replace function public.speed_board_size(p_language text, p_seconds int, p_period text, p_difficulty text default 'medium')
returns bigint
language sql stable security definer set search_path = public as $$
  select count(distinct s.user_id) from public.speed_scores s
  left join public.profiles p on p.user_id = s.user_id
  where s.language = p_language and s.seconds = p_seconds and s.difficulty = p_difficulty
    and public.speed_rank_ok(s.language, s.wpm, s.accuracy)
    and coalesce(p.show_on_leaderboard, true)
    and (p_period = 'alltime' or s.created_at >= date_trunc('day', now() at time zone 'UTC') at time zone 'UTC');
$$;
grant execute on function public.speed_board_size(text, int, text, text) to anon, authenticated;

-- The daily challenge board, with the same names, photos and choice to be hidden.
create or replace function public.daily_board(p_day date, p_limit int default 10)
returns table (name text, wpm smallint, accuracy smallint, mine boolean, avatar_url text)
language sql stable security definer set search_path = public as $$
  select coalesce(p.display_name, d.name), d.wpm, d.accuracy, coalesce(d.user_id = auth.uid(), false), p.avatar_url
  from public.daily_scores d
  left join public.profiles p on p.user_id = d.user_id
  where d.day = p_day and coalesce(p.show_on_leaderboard, true)
  order by d.wpm desc, d.created_at
  limit least(greatest(p_limit, 1), 100);
$$;
grant execute on function public.daily_board(date, int) to anon, authenticated;
