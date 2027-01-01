import { experience, levelInfo, readAchievementData } from '@/lib/achievements';
import { currentStreak, getActivity, getHistory, longestStreak, readStored, STORAGE_KEYS } from '@/lib/storage';
import { HERITAGE_SITES } from '@/lib/games/heritage';
import type { HistoryEntry } from '@/lib/typing/types';

export interface AccountStats {
  tests: number;
  /** Best speed in a timed test at the default difficulty. */
  bestWpm: number;
  /** Average speed and accuracy over the last 10 tests. */
  recentWpm: number;
  recentAccuracy: number;
  /** Minutes of practice, all time. */
  minutes: number;
  streak: number;
  longestStreak: number;
  level: number;
  placesVisited: number;
  places: number;
  firstTestAt: number | null;
}

const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** A summary of everything this person has done, for their profile. */
export function accountStats(history: HistoryEntry[] = getHistory()): AccountStats {
  const activity = getActivity();
  const recent = history.slice(-10);
  const heritage = readStored<Record<string, { stars?: number }>>(STORAGE_KEYS.heritage, {});
  return {
    tests: history.length,
    bestWpm: Math.round(Math.max(0, ...history.filter((h) => (h.mode ?? 'time') === 'time' && (h.difficulty ?? 'medium') === 'medium').map((h) => h.wpm))),
    recentWpm: Math.round(average(recent.map((h) => h.wpm))),
    recentAccuracy: Math.round(average(recent.map((h) => h.accuracy))),
    minutes: Math.round(Object.values(activity).reduce((a, b) => a + b, 0) / 60),
    streak: currentStreak(activity),
    longestStreak: longestStreak(activity),
    level: levelInfo(experience(readAchievementData())).level,
    placesVisited: HERITAGE_SITES.filter((s) => (heritage[s.id]?.stars ?? 0) > 0).length,
    places: HERITAGE_SITES.length,
    firstTestAt: history.length ? Math.min(...history.map((h) => h.timestamp)) : null,
  };
}
