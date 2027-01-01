import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptySnapshot, mergeHeritage, parseSnapshot, type Snapshot } from './merge';
import { getHistory, readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';

const server = vi.hoisted(() => ({
  userId: 'user-a' as string | null,
  row: null as null | { data: unknown },
  saved: [] as { user_id: string; data: Snapshot }[],
  failSave: false,
}));

vi.mock('@/lib/supabase/config', () => ({
  supabaseConfigured: () => true,
  getSupabase: async () => ({
    auth: {
      getSession: async () => ({ data: { session: server.userId ? { user: { id: server.userId, is_anonymous: false } } : null } }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: server.row, error: null }) }) }),
      upsert: async (row: { user_id: string; data: Snapshot }) => {
        if (server.failSave) return { error: { message: 'offline' } };
        server.saved.push(row);
        server.row = { data: row.data };
        return { error: null };
      },
    }),
  }),
}));

import { autoSyncOn, hasProgress, lastSyncSummary, needsChoice, setAutoSync, syncNow } from './account';
import { localSnapshot } from './local';

function keep(...entries: ReturnType<typeof test>[]) {
  writeStored(STORAGE_KEYS.history, [...getHistory(), ...entries]);
}

function test(id: string, t = 1) {
  return { id, timestamp: t, wpm: 30, accuracy: 95, mode: 'time' as const, length: 60, rawWpm: 32, consistency: 80, language: 'amharic' as const };
}

describe('syncing with the account', () => {
  beforeEach(() => {
    window.localStorage.clear();
    server.userId = 'user-a';
    server.row = null;
    server.saved = [];
    server.failSave = false;
  });

  it('adds what was done before signing in to the account on first sign-in, and says how much', async () => {
    keep(test('guest-1'));
    keep(test('guest-2', 2));
    const outcome = await syncNow();
    expect(outcome).toEqual({ kind: 'synced', added: 2, firstTime: true });
    expect(server.saved[0].data.history.map((h) => h.id)).toEqual(['guest-1', 'guest-2']);
    expect(lastSyncSummary()).toMatchObject({ added: 2, firstTime: true });
    // A second sync adds nothing new and is no longer the first time.
    expect(await syncNow()).toEqual({ kind: 'synced', added: 0, firstTime: false });
  });

  it('brings the account\u2019s progress to a new device, heritage places and game settings included', async () => {
    server.row = {
      data: {
        ...emptySnapshot(),
        history: [test('phone-1')],
        heritage: { aksum: { stars: 3, bestWpm: 40, plays: 2 } },
        prefs: { gameSettings: { difficulty: 'hard', language: 'english' } },
        prefsAt: 5,
      },
    };
    await syncNow();
    expect(getHistory().map((h) => h.id)).toEqual(['phone-1']);
    expect(readStored(STORAGE_KEYS.heritage, {})).toEqual({ aksum: { stars: 3, bestWpm: 40, plays: 2 } });
    expect(readStored(STORAGE_KEYS.gameSettings, null)).toEqual({ difficulty: 'hard', language: 'english' });
  });

  it('asks before mixing in progress another account left on this device', async () => {
    keep(test('a-1'));
    await syncNow();
    // Someone else signs in on the same device.
    server.userId = 'user-b';
    server.row = { data: { ...emptySnapshot(), history: [test('b-1', 5)] } };
    expect(needsChoice({ id: 'user-b', email: 'b@example.com' })).toBe(true);
    expect(await syncNow()).toEqual({ kind: 'needs-choice', tests: 1 });
    expect(getHistory().map((h) => h.id)).toEqual(['a-1']);

    // "Use this account's progress only" keeps B's and removes A's from this device.
    expect(await syncNow('replace')).toMatchObject({ kind: 'synced', added: 0 });
    expect(getHistory().map((h) => h.id)).toEqual(['b-1']);
    expect(needsChoice({ id: 'user-b', email: 'b@example.com' })).toBe(false);
  });

  it('can add the other account\u2019s progress when the person chooses to', async () => {
    keep(test('a-1'));
    await syncNow();
    server.userId = 'user-b';
    server.row = { data: { ...emptySnapshot(), history: [test('b-1', 5)] } };
    expect(await syncNow('merge')).toMatchObject({ kind: 'synced', added: 1 });
    expect(getHistory().map((h) => h.id).sort()).toEqual(['a-1', 'b-1']);
  });

  it('keeps this device untouched when saving to the account fails', async () => {
    keep(test('local-1'));
    server.row = { data: { ...emptySnapshot(), history: [test('remote-1')] } };
    server.failSave = true;
    await expect(syncNow()).rejects.toBeTruthy();
    expect(getHistory().map((h) => h.id)).toEqual(['local-1']);
    expect(lastSyncSummary()).toBeNull();
  });

  it('syncs by itself unless turned off on this device', () => {
    expect(autoSyncOn()).toBe(true);
    setAutoSync(false);
    expect(autoSyncOn()).toBe(false);
    setAutoSync(true);
    expect(autoSyncOn()).toBe(true);
  });

  it('counts only real progress, not settings alone', () => {
    expect(hasProgress(emptySnapshot())).toBe(false);
    writeStored(STORAGE_KEYS.heritage, { aksum: { stars: 1, bestWpm: 10, plays: 1 } });
    expect(hasProgress(localSnapshot())).toBe(true);
  });
});

describe('merging heritage places', () => {
  it('keeps the best stars and speed from either side and checks saved data', () => {
    expect(
      mergeHeritage({ aksum: { stars: 1, bestWpm: 30, plays: 4 } }, { aksum: { stars: 3, bestWpm: 20, plays: 1 }, simien: { stars: 2, bestWpm: 15, plays: 1 } }),
    ).toEqual({ aksum: { stars: 3, bestWpm: 30, plays: 4 }, simien: { stars: 2, bestWpm: 15, plays: 1 } });
    expect(parseSnapshot({ version: 1, heritage: { aksum: { stars: 9, bestWpm: 'x' } } }).heritage).toEqual({ aksum: { stars: 3, bestWpm: 0, plays: 0 } });
    expect(parseSnapshot({ version: 1 }).heritage).toEqual({});
  });
});
