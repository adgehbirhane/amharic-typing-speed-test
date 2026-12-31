import { describe, expect, it } from 'vitest';
import { emptySnapshot, mergeDaily, mergeSnapshots, othersTotal, parseSnapshot, type Snapshot } from './merge';
import { applySnapshot, localSnapshot } from './local';
import { addHistory, getActivity, getCharStats, getHistory, recordActivity, recordCharStats, saveSettings } from '@/lib/storage';
import { getProfile } from '@/lib/profile';

function entry(id: string, t: number) {
  return { id, timestamp: t, wpm: 30, accuracy: 95 };
}

describe('merging two devices', () => {
  it('never counts the same practice twice, however often they sync', () => {
    const phone: Snapshot = { ...emptySnapshot(), devices: { phone: { activity: { '2026-12-30': 300 }, charStats: {} } } };
    let account = mergeSnapshots(phone, emptySnapshot(), 'phone');
    const laptop: Snapshot = { ...emptySnapshot(), devices: { laptop: { activity: { '2026-12-30': 200 }, charStats: {} } } };
    account = mergeSnapshots(laptop, account, 'laptop');
    account = mergeSnapshots(laptop, account, 'laptop');
    account = mergeSnapshots(phone, account, 'phone');
    const total = othersTotal(account.devices, 'nobody');
    expect(total.activity['2026-12-30']).toBe(500);
  });

  it('joins test history by id and keeps the first daily attempt as the official one', () => {
    const a = { ...emptySnapshot(), history: [entry('1', 1), entry('2', 3)] };
    const b = { ...emptySnapshot(), history: [entry('2', 3), entry('3', 2)] };
    expect(mergeSnapshots(a, b, 'x').history.map((h) => h.id)).toEqual(['1', '3', '2']);
    const daily = mergeDaily(
      { d: { day: 'd', wpm: 40, accuracy: 90, bestWpm: 45, attempts: 2, at: 200 } },
      { d: { day: 'd', wpm: 30, accuracy: 99, bestWpm: 50, attempts: 1, at: 100 } },
    );
    expect(daily.d).toMatchObject({ wpm: 30, bestWpm: 50, attempts: 2, at: 100 });
  });

  it('keeps the newest preferences', () => {
    const older = { ...emptySnapshot(), prefs: { goal: 10 }, prefsAt: 1 };
    const newer = { ...emptySnapshot(), prefs: { goal: 20 }, prefsAt: 2 };
    expect(mergeSnapshots(older, newer, 'x').prefs.goal).toBe(20);
    expect(mergeSnapshots(newer, older, 'x').prefs.goal).toBe(20);
  });

  it('ignores a row that is not a snapshot', () => {
    expect(parseSnapshot({ hello: 1 })).toEqual(emptySnapshot());
    expect(parseSnapshot(null)).toEqual(emptySnapshot());
  });
});

describe('this device and the account', () => {
  it('signs in on a second device: both devices’ progress shows, and syncing again changes nothing', () => {
    // Progress already in the account from another device.
    const fromPhone: Snapshot = {
      ...emptySnapshot(),
      devices: { phone: { activity: { '2026-12-29': 600 }, charStats: { amharic: { ሰ: { attempts: 4, mistakes: 1, timed: 4, totalMs: 1200 } } } } },
      history: [entry('phone-1', 10)],
      prefs: { goal: 15 },
      prefsAt: 5,
    };
    // This device practised as a guest.
    recordActivity(120);
    recordCharStats('amharic', 'ሰ', 'ሰ', new Set());
    addHistory({ wpm: 33, accuracy: 97, mode: 'time', length: 30, language: 'amharic' });
    saveSettings({ mode: 'words', duration: 30, wordCount: 25, difficulty: 'easy', language: 'amharic' });

    const merged = mergeSnapshots(localSnapshot(), fromPhone, getProfile().id);
    applySnapshot(merged);
    expect(getHistory()).toHaveLength(2);
    expect(getActivity()['2026-12-29']).toBe(600);
    expect(getCharStats('amharic')['ሰ'].attempts).toBe(5);

    // A second sync must not add the phone's counts again.
    applySnapshot(mergeSnapshots(localSnapshot(), merged, getProfile().id));
    expect(getCharStats('amharic')['ሰ'].attempts).toBe(5);
    expect(getActivity()['2026-12-29']).toBe(600);
  });
});

describe('sign-in link checks', () => {
  it('refuses an address that is not an email before sending anything', async () => {
    const { sendSignInLink } = await import('./account');
    expect(await sendSignInLink('not-an-email')).toBe('invalid');
    expect(await sendSignInLink('me@example.com')).toBe('unavailable');
  });
});
