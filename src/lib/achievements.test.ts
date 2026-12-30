import { describe, expect, it } from 'vitest';
import { earnedBadges, experience, levelInfo, takeNewAchievements, xpForLevel, type AchievementData } from './achievements';
import { addHistory, recordActivity } from './storage';
import type { HistoryEntry } from './typing/types';

function entry(wpm: number, accuracy: number, seconds = 60, extra: Partial<HistoryEntry> = {}): HistoryEntry {
  return { id: String(Math.random()), timestamp: 1, wpm, accuracy, elapsedMs: seconds * 1000, language: 'amharic', ...extra };
}

function data(patch: Partial<AchievementData> = {}): AchievementData {
  return { history: [], activity: {}, goalMinutes: 10, gameBests: {}, dailyDays: 0, lessonFamilies: 4, ...patch };
}

describe('levels', () => {
  it('uses a gentle curve', () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 100, 300, 600, 1000]);
    expect(levelInfo(0)).toMatchObject({ level: 1, title: 'ጀማሪ', into: 0, span: 100 });
    expect(levelInfo(350)).toMatchObject({ level: 3, into: 50, span: 300 });
    expect(levelInfo(xpForLevel(10)).title).toBe('ብቁ');
  });

  it('earns experience for correct words, weighted by accuracy, plus bonuses', () => {
    // 30 WPM for a minute at 100% = 30 words + 2 for finishing.
    expect(experience(data({ history: [entry(30, 100)] }))).toBe(32);
    expect(experience(data({ history: [entry(30, 50)] }))).toBe(17);
    expect(experience(data({ gameBests: { 'word-rain': { score: 1, wpm: 1, accuracy: 1, plays: 3, timestamp: 1 } } }))).toBe(30);
    expect(experience(data({ dailyDays: 2, lessonFamilies: 6 }))).toBe(80);
  });
});

describe('badges', () => {
  it('are earned from real results only', () => {
    expect(earnedBadges(data()).size).toBe(0);
    const earned = earnedBadges(data({ history: [entry(32, 95)] }));
    expect(earned.has('first-test')).toBe(true);
    expect(earned.has('wpm-30')).toBe(true);
    expect(earned.has('wpm-40')).toBe(false);
    // Fast but careless does not count.
    expect(earnedBadges(data({ history: [entry(45, 80)] })).has('wpm-40')).toBe(false);
    // English speed does not count toward the Amharic speed badges.
    expect(earnedBadges(data({ history: [entry(45, 99, 60, { language: 'english' })] })).has('wpm-40')).toBe(false);
  });

  it('counts streaks and goal days', () => {
    const activity = { '2026-12-28': 700, '2026-12-29': 30, '2026-12-30': 30 };
    const earned = earnedBadges(data({ activity }));
    expect(earned.has('streak-3')).toBe(true);
    expect(earned.has('goal-1')).toBe(true);
    expect(earned.has('streak-7')).toBe(false);
  });
});

describe('announcements', () => {
  it('records existing achievements silently the first time, then announces each new one once', () => {
    addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 25, accuracy: 95, elapsedMs: 60000 });
    expect(takeNewAchievements()).toEqual({ badges: [], level: null });
    addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 31, accuracy: 96, elapsedMs: 60000 });
    const fresh = takeNewAchievements();
    expect(fresh.badges.map((b) => b.id)).toContain('wpm-30');
    expect(takeNewAchievements().badges).toHaveLength(0);
  });

  it('announces a level up', () => {
    takeNewAchievements();
    for (let i = 0; i < 4; i++) addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 30, accuracy: 100, elapsedMs: 60000 });
    recordActivity(60);
    expect(takeNewAchievements().level?.level).toBe(2);
  });
});
