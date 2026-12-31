import { describe, expect, it } from 'vitest';
import {
  currentStreak,
  dayKey,
  getActivity,
  getCharStats,
  longestStreak,
  recordActivity,
  recordCharStats,
  setDailyGoalMinutes,
  weakestChars,
} from './storage';
import { recordPractice } from './progress';
import { challengeNumber, dailyPassage, seededRandom, shareText } from './daily';
import { localDailyLeaderboard, personalRank } from './dailyLeaderboard';
import { practiceScore, practiceText, allWords } from './typing/practice';

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

describe('per-letter stats', () => {
  it('counts attempts and mistakes per letter, skipping spaces and punctuation', () => {
    recordCharStats('amharic', 'ሰላም ነው።', 'ሰላም ነው።', new Set([1]));
    const stats = getCharStats('amharic');
    expect(stats['ላ']).toMatchObject({ attempts: 1, mistakes: 1 });
    expect(stats['ሰ']).toMatchObject({ attempts: 1, mistakes: 0 });
    expect(stats[' ']).toBeUndefined();
    expect(stats['።']).toBeUndefined();
  });

  it('adds up letter times and leaves long pauses out', () => {
    recordCharStats('amharic', 'ሰላም', 'ሰላም', new Set(), new Map([[1, 400], [2, 9000]]));
    recordCharStats('amharic', 'ሰላም', 'ሰላም', new Set(), new Map([[1, 200]]));
    const stats = getCharStats('amharic');
    expect(stats['ላ']).toMatchObject({ attempts: 2, timed: 2, totalMs: 600 });
    expect(stats['ም']).toMatchObject({ attempts: 2, timed: 0, totalMs: 0 });
  });

  it('ranks the weakest letters, ignoring letters seen only a few times', () => {
    for (let i = 0; i < 10; i++) recordCharStats('amharic', 'ሰላ', i < 6 ? 'ሰለ' : 'ሰላ', new Set());
    recordCharStats('amharic', 'ጨ', 'ቸ', new Set()); // one wrong attempt: not enough data
    const weak = weakestChars(getCharStats('amharic'));
    expect(weak[0].char).toBe('ላ');
    expect(weak[0].errorRate).toBeCloseTo(0.6);
    expect(weak.find((w) => w.char === 'ጨ')).toBeUndefined();
  });

  it('keeps English letters case-insensitive', () => {
    recordCharStats('english', 'Aa', 'Aa', new Set());
    expect(getCharStats('english').a.attempts).toBe(2);
  });
});

describe('streaks', () => {
  it('counts consecutive days and keeps the streak until the day is over', () => {
    recordActivity(60, day(2026, 12, 27));
    recordActivity(60, day(2026, 12, 28));
    recordActivity(60, day(2026, 12, 29));
    const activity = getActivity();
    expect(currentStreak(activity, day(2026, 12, 29))).toBe(3);
    // Next morning, before practising: still 3.
    expect(currentStreak(activity, day(2026, 12, 30))).toBe(3);
    // A day missed: gone.
    expect(currentStreak(activity, day(2026, 12, 31))).toBe(0);
    expect(longestStreak(activity)).toBe(3);
  });

  it('works across month and year ends', () => {
    recordActivity(60, day(2026, 12, 31));
    recordActivity(60, day(2027, 1, 1));
    expect(currentStreak(getActivity(), day(2027, 1, 1))).toBe(2);
    expect(dayKey(day(2027, 1, 1))).toBe('2027-01-01');
  });
});

describe('recordPractice messages', () => {
  it('celebrates reaching the daily goal once', () => {
    setDailyGoalMinutes(5);
    const now = day(2026, 12, 30);
    expect(recordPractice(200, undefined, now)).toBeNull();
    expect(recordPractice(200, undefined, now)).toMatchObject({ icon: 'target', text: expect.stringContaining('5') });
    expect(recordPractice(200, undefined, now)).toBeNull();
  });

  it('mentions the streak on the first practice of a new day', () => {
    recordPractice(30, undefined, day(2026, 12, 29));
    expect(recordPractice(30, undefined, day(2026, 12, 30))).toMatchObject({ icon: 'flame', text: expect.stringContaining('2') });
    expect(recordPractice(30, undefined, day(2026, 12, 30))).toBeNull();
  });
});

describe('daily challenge', () => {
  it('gives everyone the same passage for the same day', () => {
    expect(dailyPassage('2027-01-05')).toBe(dailyPassage('2027-01-05'));
    expect(dailyPassage('2027-01-05').length).toBeGreaterThan(50);
  });

  it('never repeats the passage two days in a row', () => {
    const start = new Date(2026, 11, 30);
    let previous = '';
    for (let i = 0; i < 120; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const passage = dailyPassage(dayKey(d));
      expect(passage).not.toBe(previous);
      previous = passage;
    }
  });

  it('numbers challenges from the launch day', () => {
    expect(challengeNumber('2026-12-30')).toBe(1);
    expect(challengeNumber('2027-01-01')).toBe(3);
  });

  it('builds a share text with the number, speed and accuracy', () => {
    const text = shareText({ day: '2026-12-31', wpm: 41.6, accuracy: 97.2 }, 'https://example.com/daily');
    expect(text).toContain('#2');
    expect(text).toContain('42');
    expect(text).toContain('97%');
    expect(text).toContain('https://example.com/daily');
  });

  it('seeded random is repeatable', () => {
    const a = seededRandom(5);
    const b = seededRandom(5);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('keeps the first attempt of a day as the official score', async () => {
    await localDailyLeaderboard.submit('2026-12-30', { wpm: 30, accuracy: 95 });
    const second = await localDailyLeaderboard.submit('2026-12-30', { wpm: 45, accuracy: 99 });
    expect(second.wpm).toBe(30);
    expect(second.bestWpm).toBe(45);
    expect(second.attempts).toBe(2);
    await localDailyLeaderboard.submit('2026-12-31', { wpm: 40, accuracy: 95 });
    const history = await localDailyLeaderboard.history();
    expect(history.map((h) => h.day)).toEqual(['2026-12-31', '2026-12-30']);
    expect(personalRank('2026-12-31', history)).toBe(1);
    expect(personalRank('2026-12-30', history)).toBe(2);
  });
});

describe('weak-letter practice', () => {
  it('scores exact weak letters above other forms of the same consonant', () => {
    expect(practiceScore('ላም', ['ላ'])).toBe(3);
    expect(practiceScore('ልብ', ['ላ'])).toBe(1);
    expect(practiceScore('ቤት', ['ላ'])).toBe(0);
  });

  it('builds a text where most words contain the weak letters', () => {
    const text = practiceText('amharic', ['ጨ', 'ፀ'], 30, seededRandom(3));
    const words = text.split(' ');
    expect(words).toHaveLength(30);
    const focused = words.filter((w) => practiceScore(w, ['ጨ', 'ፀ']) > 0);
    expect(focused.length).toBeGreaterThanOrEqual(15);
  });

  it('falls back to ordinary words with no data', () => {
    expect(practiceText('amharic', [], 20, seededRandom(1)).split(' ')).toHaveLength(20);
  });

  it('collects words without punctuation from the passages', () => {
    const words = allWords('amharic');
    expect(words.length).toBeGreaterThan(200);
    expect(words.some((w) => /[።፣]/.test(w))).toBe(false);
  });
});
