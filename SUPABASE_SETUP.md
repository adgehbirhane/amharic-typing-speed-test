# Shared services (optional)

The site works fully without a server: tests, lessons, games, progress, badges and the daily
challenge are all stored on each person's device. A few features need a shared server, and
they switch on only once these settings exist. Until then they stay hidden or fall back to
the on-device version.

| Feature | Needs |
| --- | --- |
| Shared daily challenge leaderboard | Supabase (steps 1, 2 and 4) |
| Live races (quick races and private rooms) | Supabase (steps 1, 2 and 5) |
| Speed test leaderboard (15 and 60 seconds, daily and all-time) | Supabase (steps 1, 2 and 4) |
| Accounts with progress sync across devices | Supabase (steps 1, 2, 4 and 6) |
| Google name and photo on leaderboards, and the choice to stay off them | Supabase (steps 1, 2, 4 and 6) |
| Daily reminder notifications | Supabase + VAPID keys + the `send-reminders` function (steps 1, 2 and 3) |

Supabase's free plan is enough for this site.

## 1. Create the Supabase project

1. Sign up at https://supabase.com and create a new project (pick the region closest to your users).
2. Open **SQL Editor**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and run it.
3. Open **Project Settings → API Keys** and copy the **Project URL** and the **publishable** key
   (`sb_publishable_…`; older projects call it the **anon public** key). Never put the
   **secret** or **service_role** key on Vercel or in this repository.

## 2. Add the settings on Vercel

In Vercel: open the project, then **Settings → Environment Variables**, and add:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | the Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key (`NEXT_PUBLIC_SUPABASE_ANON_KEY` also works) |

Tick all three environments (Production, Preview and Development), then redeploy from
**Deployments → ⋯ → Redeploy**: Next.js puts these values into the site when it builds, so a
change only shows after a new build. The publishable key is meant to be public: every table is protected by row-level
security or reachable only through checked database functions.

For local development, put the same two lines in `.env.local` (already ignored by git).

## 3. Daily reminders

1. Make a key pair for web push (once, on your computer): `npx web-push generate-vapid-keys`
2. On Vercel, add `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = the **public** key, and redeploy.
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

Every score is checked by the database before it is saved: today's challenge only, 1–250 WPM,
0–100% accuracy, at least 5 seconds, no more than 1,250 correct letters a minute, and words a
minute that fit the letters typed. A score that fails any of these is refused.

The speed test leaderboard uses the same anonymous sign-in. It has a board for each language,
test length (15, 30 or 60 seconds) and difficulty (medium or hard). A result is ranked with more
than 85% accuracy and more than 30 WPM in Amharic or 40 WPM in English; to change these, edit
`speed_rank_ok` in the schema and `MIN_RANKED_ACCURACY` and `MIN_RANKED_WPM` in
`src/lib/speedLeaderboard.ts`, then run the schema again. The database also checks each result:
no more than 1,250 correct letters a minute, words a minute that fit the letters typed, in
English raw speed not below the result, and at most one result every 10 seconds per person.
Re-running `supabase/schema.sql` adds the new tables and functions without touching existing data.

## 5. Live races

Races use Supabase Realtime and store nothing. In **Realtime → Settings**, leave **Allow public
access** on (the default); if it is off, races cannot connect.

## 6. Accounts and sync

People sign in with Google in one click (or, if they prefer, with a link sent to their email; no
password either way). Playing as a guest keeps working, and on first sign-in everything done on
that device is added to the account.

### 6a. Where sign-in sends people back (do this first)

The site always asks Supabase to send people back to the address they signed in from, for
example `https://typing.belay.et/account`. Supabase only does that when the address is on its
list; otherwise it falls back to the **Site URL**, which is `http://localhost:3000` in a new
project. That is why a sign-in or confirmation link can open `localhost`.

In Supabase, **Authentication → URL Configuration**:

1. **Site URL**: `https://typing.belay.et`
2. **Redirect URLs**, add each of these:
   - `https://typing.belay.et/**`
   - `https://*-YOUR_VERCEL_TEAM.vercel.app/**` (Vercel preview builds; the team part is the end
     of any preview address, for example `-belay-birhanus-projects.vercel.app`)
   - `http://localhost:3000/**` (local development)

Links already sent before this change still point to the old address; ask for a new one.

### 6b. Sign in with Google

1. In [Google Cloud Console](https://console.cloud.google.com/), open **APIs & Services →
   OAuth consent screen** (Google Auth Platform → **Branding**) and fill in the app name
   (for example *አማርኛን እንጻፍ · Amharic Typing Test*), support email, the logo, and the home page,
   privacy policy and terms links. Under **Audience**, publish the app so anyone can sign in.
   Under **Data Access**, the default `email`, `profile` and `openid` scopes are all this site uses.
2. Under **Clients**, create an **OAuth client ID** of type *Web application*:
   - **Authorised JavaScript origins**: `https://typing.belay.et`
   - **Authorised redirect URIs**: the callback that Supabase shows under **Authentication →
     Sign In / Providers → Google**, which looks like
     `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
3. Paste the client ID and client secret into that Google provider page in Supabase, turn it on
   and save.
4. On Vercel add `NEXT_PUBLIC_AUTH_GOOGLE` = `true` (all environments) and redeploy. The Google
   button appears only then, as the first choice on the sign-in page; the email link moves to a
   smaller "Sign in with an email link instead" option under it.

Once signed in, the top bar shows the person's Google photo, and the account menu shows their
name and email.

Google's sign-in page says "to continue to YOUR_PROJECT_REF.supabase.co". To show your own
address there instead, set up a custom domain for Supabase Auth (a paid Supabase add-on) and use
its callback address in step 2.

### 6c. Email links (optional)

1. **Authentication → Sign In / Providers → Email**: leave **Enable email provider** on. A guest
   who adds an email keeps the same account, so their leaderboard results stay theirs.
2. Supabase's built-in email sender is limited to a few emails an hour and is meant for testing.
   Before many people use email links, add your own SMTP under **Authentication → Emails → SMTP
   Settings** (for example Resend, Brevo or Amazon SES).

## Updating the database after a new version

New features sometimes add tables or functions. Each time, open **SQL Editor**, paste the whole of
[`supabase/schema.sql`](supabase/schema.sql) again and run it. It only adds what is missing and
updates the functions; it never deletes scores or progress.

## When something does not work

| What you see | What to do |
| --- | --- |
| The leaderboard says it is **not fully set up yet** (details `PGRST202` or `42883`) | Run `supabase/schema.sql` in the SQL Editor, as in step 1. |
| Results are not sent to the leaderboard for people who are not signed in | Turn on **Allow anonymous sign-ins** (step 4). |
| A result says **Not ranked** | The line under the result gives the reason: the test length, the difficulty, a topic text, or accuracy or speed below the bar. |
| A result says it **could not be sent**, with a code | `P0001` with a message means the database refused it (for example, two results within 10 seconds). Press **Send again**. `PGRST202` means the schema needs running again. |
| The leaderboard says **could not load** with another code | Check the project is not paused in the Supabase dashboard, then press **Try again**. |
| Sign-in links or Google open `localhost` | Fix the **Site URL** and **Redirect URLs** (step 6a). |
| **Delete account** fails | Run `supabase/schema.sql` again: it adds the delete step. |

## What people see before this is set up

- **/games/live-race** shows that live races are not open yet and points to the car race against the computer.
- **/daily** keeps the personal, on-device history only.
- The **Daily reminder** card is hidden.
- **/leaderboard** shows the best results on this device only.
- **/account** says accounts are not open yet; everything keeps working without one.
- The account menu in the top bar still holds the language, theme and settings, without the sign-in part.
