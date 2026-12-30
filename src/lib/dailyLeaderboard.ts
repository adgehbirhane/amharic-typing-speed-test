import { STORAGE_KEYS } from '@/lib/storage';
import { MAX_HUMAN_WPM } from '@/lib/typing/metrics';
import type { DailyResult } from '@/lib/daily';

/**
 * Where daily challenge scores are kept.
 *
 * Today the site has no server, so scores live only on this device and
 * "ranking" means ranking against your own past days. To add a shared
 * leaderboard later, implement this interface against a database (for example
 * a serverless function that stores scores per day) and export it from
 * `dailyLeaderboard` below. Nothing else in the app needs to change.
 */
export interface DailyScore {
  wpm: number;
  accuracy: number;
  elapsedMs?: number;
  /** Correctly typed characters. */
  chars?: number;
}

export interface DailyLeaderboard {
  /** Saves an attempt. The first attempt of a day is the official score. */
  submit(day: string, score: DailyScore, at?: number): Promise<DailyResult>;
  /** This person's result for a day, if any. */
  get(day: string): Promise<DailyResult | null>;
  /** This person's results, newest first. */
  history(): Promise<DailyResult[]>;
}

function readAll(): Record<string, DailyResult> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.daily);
    const value = raw ? JSON.parse(raw) : {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    // Drop impossible scores saved before the human-speed check existed.
    return Object.fromEntries(
      Object.entries(value as Record<string, DailyResult>).filter(
        ([, r]) => r && typeof r.wpm === 'number' && r.wpm <= MAX_HUMAN_WPM,
      ),
    );
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, DailyResult>) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.daily, JSON.stringify(all));
  } catch {
    // ignore: storage full or blocked
  }
}

export const localDailyLeaderboard: DailyLeaderboard = {
  async submit(day, score, at = Date.now()) {
    const all = readAll();
    const previous = all[day];
    const result: DailyResult = previous
      ? { ...previous, bestWpm: Math.max(previous.bestWpm, score.wpm), attempts: previous.attempts + 1 }
      : { day, wpm: score.wpm, accuracy: score.accuracy, bestWpm: score.wpm, attempts: 1, at, elapsedMs: score.elapsedMs, chars: score.chars };
    all[day] = result;
    writeAll(all);
    return result;
  },
  async get(day) {
    return readAll()[day] ?? null;
  },
  async history() {
    return Object.values(readAll()).sort((a, b) => b.day.localeCompare(a.day));
  },
};

export const dailyLeaderboard: DailyLeaderboard = localDailyLeaderboard;

/** Rank (1 = best) of a day's official score among all of this person's days. */
export function personalRank(day: string, history: DailyResult[]): number | null {
  const today = history.find((h) => h.day === day);
  if (!today) return null;
  return 1 + history.filter((h) => h.wpm > today.wpm).length;
}
