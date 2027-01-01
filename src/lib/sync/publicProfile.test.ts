import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ upserts: [] as unknown[], fail: false }));
vi.mock('@/lib/supabase/config', () => ({
  supabaseConfigured: () => true,
  getSupabase: async () => ({
    from: () => ({
      upsert: async (row: unknown) => {
        if (db.fail) return { error: { code: '42P01', message: 'relation "profiles" does not exist' } };
        db.upserts.push(row);
        return { error: null };
      },
    }),
  }),
}));

import { publicProfileFor, resetSavedProfile, savePublicProfile } from './publicProfile';
import { setOptions } from '@/lib/options';
import { saveProfileName } from '@/lib/profile';

const google = { id: 'u1', email: 'abebe@example.com', name: 'Abebe Kebede', avatar: 'https://lh3.googleusercontent.com/a/x' };

describe('what leaderboards show for an account', () => {
  beforeEach(() => {
    window.localStorage.clear();
    db.upserts = [];
    db.fail = false;
    resetSavedProfile();
  });

  it('uses the Google first name and photo by default, and the chosen name when there is one', () => {
    expect(publicProfileFor(google)).toEqual({ display_name: 'Abebe', avatar_url: google.avatar, show_on_leaderboard: true });
    saveProfileName('Abe K');
    expect(publicProfileFor(google).display_name).toBe('Abe K');
  });

  it('follows the Settings switches for being shown and for the photo', () => {
    setOptions({ leaderboardPhoto: false });
    expect(publicProfileFor(google).avatar_url).toBeNull();
    setOptions({ leaderboardVisible: false });
    expect(publicProfileFor(google).show_on_leaderboard).toBe(false);
  });

  it('saves only when something changed, and copes with a database not updated yet', async () => {
    expect(await savePublicProfile(google)).toBe(true);
    expect(await savePublicProfile(google)).toBe(true);
    expect(db.upserts).toHaveLength(1);
    setOptions({ leaderboardVisible: false });
    db.fail = true;
    expect(await savePublicProfile(google)).toBe(false);
  });
});
