# Shared services (optional)

The site works fully without a server: tests, lessons, games, progress, badges and the daily
challenge are all stored on each person's device. A few features need a shared server, and
they switch on only once these settings exist. Until then they stay hidden or fall back to
the on-device version.

| Feature | Needs |
| --- | --- |
| Shared daily challenge leaderboard | Supabase (steps 1, 2 and 4) |
| Live races (quick races and private rooms) | Supabase (steps 1 and 2) |
| Daily reminder notifications | Supabase + VAPID keys + the `send-reminders` function (steps 1, 2 and 3) |

Supabase's free plan is enough for this site.

## 1. Create the Supabase project

1. Sign up at https://supabase.com and create a new project (pick the region closest to your users).
2. Open **SQL Editor**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and run it.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.

## 2. Add the settings on Netlify

In Netlify: **Site configuration → Environment variables**, add:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | the Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon public key |

Then trigger a new deploy. The anon key is meant to be public: every table is protected by
row-level security or reachable only through checked database functions.

## 3. Daily reminders

1. Make a key pair for web push (once, on your computer): `npx web-push generate-vapid-keys`
2. On Netlify, add `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = the **public** key, and redeploy.
3. Install the Supabase CLI, then from this repository:
   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:you@example.com CRON_SECRET=a-long-random-string
   supabase functions deploy send-reminders --no-verify-jwt
   ```
4. In the SQL editor, enable the `pg_cron` and `pg_net` extensions (Database → Extensions), then
   schedule the function every hour (replace the two placeholders):
   ```sql
   select cron.schedule('send-reminders', '0 * * * *', $$
     select net.http_post(
       url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-reminders',
       headers := jsonb_build_object('Authorization', 'Bearer YOUR_CRON_SECRET')
     );
   $$);
   ```

People then see a **Daily reminder** card on the Progress page, pick an hour, and get one
notification a day at that hour in their own time zone. Turning it off removes their
subscription from the database.

## 4. Shared leaderboard

In Supabase: **Authentication → Sign In / Providers**, turn on **Allow anonymous sign-ins**.
Each browser then gets a private anonymous account, so the server keeps one official score per
person per day (the first attempt). Scores above 250 WPM, names with links, and scores for any
day other than today are refused by the database itself. Supabase limits how many anonymous
sign-ins one address can make (**Authentication → Rate Limits**); lower it if you see spam.

## What people see before this is set up

- **/race** shows that live races are not open yet and points to the car race against the computer.
- **/daily** keeps the personal, on-device history only.
- The **Daily reminder** card is hidden.
