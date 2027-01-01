import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Optional shared services (live races, a shared daily leaderboard, daily
 * reminders) run on Supabase. They switch on only when these public settings
 * are set on the host (Vercel); until then the site works fully on its own, offline too.
 * See SUPABASE_SETUP.md.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
/** Supabase's publishable key (sb_publishable_…), or the older anon key. Both are meant to be public. */
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

export function supabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

let client: Promise<SupabaseClient | null> | null = null;

/** The Supabase client, loaded only when the service is configured (so it adds nothing otherwise). */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured()) return Promise.resolve(null);
  if (!client) {
    client = import('@supabase/supabase-js')
      .then(({ createClient }) =>
        createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, storageKey: 'amharic-typing-auth' },
          realtime: { params: { eventsPerSecond: 20 } },
        }),
      )
      .catch(() => null);
  }
  return client;
}
