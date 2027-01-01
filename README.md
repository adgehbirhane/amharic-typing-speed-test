# አማርኛን እንጻፍ · Amharic Typing Test

A typing speed test, lessons and games for Amharic, with an English mode. Live at
[typing.belay.et](https://typing.belay.et).

- **Speed test** in 15, 30, 60 or 120 seconds, or by word count, with live WPM, accuracy and a
  results card to share.
- **Lessons** that teach the fidel one family at a time, and practice built from each person's
  slowest and most-missed letters.
- **Daily challenge**, streaks, goals, levels and badges.
- **Games**: the Heritage Journey in 3D, a car race, typing defense, word rain, balloon pop and
  live races against other people.
- **Works offline** once loaded, in Amharic and English, with 17 themes and several fonts.

Everything is saved on the person's own device. Shared leaderboards, live races, accounts with
Google sign-in and daily reminders switch on once Supabase is set up: see
[SUPABASE_SETUP.md](SUPABASE_SETUP.md).

## Develop

```sh
npm install
npm run dev        # http://localhost:3000
```

For the shared services locally, put the Supabase settings from the setup guide in `.env.local`.

## Check before pushing

```sh
npm test           # unit and component tests
npm run typecheck
npm run lint
npm run build      # production build
```

## Stack

Next.js (App Router), React, Tailwind CSS, three.js with React Three Fiber for the 3D game,
Supabase for the optional shared services, and Vitest with Testing Library for tests.
Deployed on Vercel.
