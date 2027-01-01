import { getSupabase } from '@/lib/supabase/config';
import { getOptions } from '@/lib/options';
import { getProfile } from '@/lib/profile';
import { cleanName } from '@/lib/race/race';
import type { Account } from './account';

export interface PublicProfile {
  display_name: string | null;
  avatar_url: string | null;
  show_on_leaderboard: boolean;
}

/**
 * What leaderboards show for a signed-in account: the name picked on this site, or else the
 * first name from Google; the Google photo if the person shows it; and whether to be listed.
 */
export function publicProfileFor(account: Account): PublicProfile {
  const options = getOptions();
  const first = account.name?.trim().split(/\s+/)[0] ?? '';
  const name = cleanName(getProfile().name) || cleanName(first) || null;
  return {
    display_name: name,
    avatar_url: options.leaderboardPhoto && account.avatar ? account.avatar : null,
    show_on_leaderboard: options.leaderboardVisible,
  };
}

let last = '';

/**
 * Saves the account's public profile when it has changed. Best effort: a database that has
 * not been updated yet simply keeps showing the name typed with each result.
 */
export async function savePublicProfile(account: Account): Promise<boolean> {
  const profile = publicProfileFor(account);
  const key = JSON.stringify([account.id, profile]);
  if (key === last) return true;
  const db = await getSupabase();
  if (!db) return false;
  const { error } = await db
    .from('profiles')
    .upsert({ user_id: account.id, ...profile, updated_at: new Date().toISOString() });
  if (error) return false;
  last = key;
  return true;
}

/** For tests: forget what was last saved. */
export function resetSavedProfile(): void {
  last = '';
}
