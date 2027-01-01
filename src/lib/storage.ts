import type { Difficulty, HistoryEntry, Language, TestSettings } from '@/lib/typing/types';
import { MAX_HUMAN_WPM } from '@/lib/typing/metrics';

/**
 * Everything is kept in this browser's localStorage: there are no accounts and
 * no server, so results never leave the device.
 */
export const STORAGE_KEYS = {
  history: 'amharic-typing-history',
  settings: 'amharic-typing-settings',
  gameBests: 'amharic-typing-game-bests',
  gameSettings: 'amharic-typing-game-settings',
  /** Heritage journey: stars and best speed for each place. */
  heritage: 'amharic-typing-heritage',
  /** Heritage journey rounds after the first: the same per place, by round. */
  heritageRounds: 'amharic-typing-heritage-rounds',
  /** Levels opened and best scores in the arcade games, per game and difficulty. */
  gameLevels: 'amharic-typing-game-levels',
  charStats: 'amharic-typing-char-stats',
  activity: 'amharic-typing-activity',
  goal: 'amharic-typing-daily-goal',
  daily: 'amharic-typing-daily-challenge',
  options: 'amharic-typing-options',
  lessons: 'amharic-typing-lessons',
  onboarding: 'amharic-typing-onboarding',
  achievementsSeen: 'amharic-typing-achievements-seen',
  reminder: 'amharic-typing-reminder',
  customText: 'amharic-typing-custom-text',
  profile: 'amharic-typing-profile',
  /** Account sync: the other devices' counts last brought in, when the preferences changed, last sync. */
  syncOthers: 'amharic-typing-sync-others',
  syncPrefsAt: 'amharic-typing-sync-prefs-at',
  syncAt: 'amharic-typing-sync-at',
  /** Which account this device last synced with, so another account's progress is never mixed in unasked. */
  syncUser: 'amharic-typing-sync-user',
  /** "off" when the person turned automatic sync off on this device. */
  syncAuto: 'amharic-typing-sync-auto',
  /** What the last sync brought together, for the Account page. */
  syncSummary: 'amharic-typing-sync-summary',
  /** Old keys from earlier versions, removed by "clear history". */
  legacy: ['amharic-typing-leaderboard', 'amharic-typing-preferences'],
} as const;

const MAX_HISTORY = 500;

/** Local calendar day, e.g. "2026-12-30". */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
export const STORAGE_EVENT = 'amharic-typing-storage';

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Keys whose newest value wins when devices sync; writing one notes the time. */
const PREF_KEYS: ReadonlySet<string> = new Set([
  'amharic-typing-settings',
  'amharic-typing-options',
  'amharic-typing-daily-goal',
  'amharic-typing-onboarding',
  'amharic-typing-profile',
  'amharic-typing-lessons',
  'amharic-typing-game-settings',
]);
let stampPrefs = true;

/** Runs `fn` without marking preferences as changed here (used when sync writes them). */
export function withoutPrefStamp(fn: () => void): void {
  stampPrefs = false;
  try {
    fn();
  } finally {
    stampPrefs = true;
  }
}

function write(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    if (stampPrefs && PREF_KEYS.has(key)) window.localStorage.setItem('amharic-typing-sync-prefs-at', String(Date.now()));
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: key }));
  } catch {
    // Storage full or blocked (private mode): the app still works, it just forgets.
  }
}

// ---------------------------------------------------------------- history

function isHistoryEntry(value: unknown): value is HistoryEntry {
  const v = value as HistoryEntry;
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof v.wpm === 'number' &&
    typeof v.accuracy === 'number' &&
    typeof v.timestamp === 'number' &&
    Number.isFinite(v.wpm) &&
    v.wpm <= MAX_HUMAN_WPM
  );
}

/** All saved tests, oldest first. */
export function getHistory(): HistoryEntry[] {
  const raw = read<unknown>(STORAGE_KEYS.history, []);
  return Array.isArray(raw) ? raw.filter(isHistoryEntry) : [];
}

export function sameTestKind(a: HistoryEntry, b: Pick<HistoryEntry, 'mode' | 'length' | 'language'>): boolean {
  return a.mode === b.mode && a.length === b.length && (a.language ?? 'amharic') === (b.language ?? 'amharic');
}

/** Best WPM so far for this kind of test (same mode, length and language). */
export function personalBest(kind: Pick<HistoryEntry, 'mode' | 'length' | 'language'>, history = getHistory()): number | null {
  const matching = history.filter((h) => sameTestKind(h, kind));
  if (matching.length === 0) return null;
  return Math.max(...matching.map((h) => h.wpm));
}

export function addHistory(entry: Omit<HistoryEntry, 'id' | 'timestamp'>, at = Date.now()): HistoryEntry {
  const saved: HistoryEntry = { ...entry, id: `${at}-${Math.random().toString(36).slice(2, 8)}`, timestamp: at };
  const history = [...getHistory(), saved].slice(-MAX_HISTORY);
  write(STORAGE_KEYS.history, history);
  return saved;
}

// ---------------------------------------------------------------- per-character stats

export interface CharStat {
  attempts: number;
  mistakes: number;
  /** Letters timed, and their total milliseconds (pauses over 3 seconds left out). */
  timed?: number;
  totalMs?: number;
}

/** A pause longer than this is the typist stopping, not a slow letter. */
export const MAX_LETTER_MS = 3000;

export type CharStats = Record<string, CharStat>;

export function getCharStats(language: Language): CharStats {
  const all = read<Partial<Record<Language, CharStats>>>(STORAGE_KEYS.charStats, {});
  return all[language] ?? {};
}

/**
 * Count, for every character typed, whether it was a mistake. Spaces and
 * punctuation are left out: they say little about which letters need practice.
 */
export function recordCharStats(
  language: Language,
  target: string,
  input: string,
  mistakePositions: ReadonlySet<number>,
  charTimes?: ReadonlyMap<number, number>,
): void {
  const all = read<Partial<Record<Language, CharStats>>>(STORAGE_KEYS.charStats, {});
  const stats: CharStats = { ...(all[language] ?? {}) };
  const typed = Math.min(input.length, target.length);
  for (let i = 0; i < typed; i++) {
    const char = target[i];
    if (!/[\p{L}\p{M}]/u.test(char)) continue;
    const key = language === 'english' ? char.toLowerCase() : char;
    const stat = stats[key] ?? { attempts: 0, mistakes: 0 };
    const ms = charTimes?.get(i);
    const timed = ms !== undefined && ms > 0 && ms <= MAX_LETTER_MS;
    stats[key] = {
      attempts: stat.attempts + 1,
      mistakes: stat.mistakes + (mistakePositions.has(i) || input[i] !== target[i] ? 1 : 0),
      timed: (stat.timed ?? 0) + (timed ? 1 : 0),
      totalMs: (stat.totalMs ?? 0) + (timed ? ms : 0),
    };
  }
  write(STORAGE_KEYS.charStats, { ...all, [language]: stats });
}

export interface WeakChar {
  char: string;
  attempts: number;
  mistakes: number;
  errorRate: number;
}

/**
 * Characters with the highest error rate. A character needs enough attempts
 * before it is judged, so one unlucky slip does not make it "weak".
 */
export function weakestChars(stats: CharStats, limit = 8, minAttempts = 5): WeakChar[] {
  return Object.entries(stats)
    .filter(([, s]) => s.attempts >= minAttempts && s.mistakes > 0)
    .map(([char, s]) => ({ char, attempts: s.attempts, mistakes: s.mistakes, errorRate: s.mistakes / s.attempts }))
    .sort((a, b) => b.errorRate - a.errorRate || b.mistakes - a.mistakes)
    .slice(0, limit);
}

// ---------------------------------------------------------------- activity, streaks, goal

/** Seconds of practice per local day. */
export type Activity = Record<string, number>;

export function getActivity(): Activity {
  return read<Activity>(STORAGE_KEYS.activity, {});
}

export function recordActivity(seconds: number, date = new Date()): void {
  if (!(seconds > 0)) return;
  const activity = getActivity();
  const key = dayKey(date);
  activity[key] = Math.round((activity[key] ?? 0) + seconds);
  write(STORAGE_KEYS.activity, activity);
}

/**
 * Days in a row with some practice, ending today, or ending yesterday when
 * today has no practice yet (the streak is not lost until the day is over).
 */
export function currentStreak(activity: Activity, today = new Date()): number {
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!activity[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activity[dayKey(cursor)]) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function longestStreak(activity: Activity): number {
  const days = Object.keys(activity)
    .filter((k) => activity[k] > 0)
    .sort();
  let best = 0;
  let run = 0;
  let previous: Date | null = null;
  for (const key of days) {
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const gap = previous ? Math.round((date.getTime() - previous.getTime()) / 86400000) : 0;
    run = previous && gap === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return best;
}

export const GOAL_OPTIONS = [5, 10, 15, 30] as const;
export const DEFAULT_GOAL_MINUTES = 10;

export function getDailyGoalMinutes(): number {
  const value = read<number>(STORAGE_KEYS.goal, DEFAULT_GOAL_MINUTES);
  return typeof value === 'number' && value > 0 ? value : DEFAULT_GOAL_MINUTES;
}

export function setDailyGoalMinutes(minutes: number): void {
  write(STORAGE_KEYS.goal, minutes);
}

// ---------------------------------------------------------------- games

export interface GameBest {
  score: number;
  wpm: number;
  accuracy: number;
  timestamp: number;
  plays: number;
}

export function getGameBests(): Record<string, GameBest> {
  const raw = read<Record<string, GameBest>>(STORAGE_KEYS.gameBests, {});
  return typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? raw : {};
}

export interface GameSaveOutcome {
  /** Best score before this game, if there was one. */
  previousBest: number | null;
  isNewBest: boolean;
}

/** Saves a finished game and says whether it beat the previous best score. */
export function saveGameResult(
  gameId: string,
  result: { score: number; wpm: number; accuracy: number },
  at = Date.now(),
): GameSaveOutcome {
  const bests = getGameBests();
  const previous = bests[gameId];
  const plays = (previous?.plays ?? 0) + 1;
  const isNewBest = !previous || result.score > previous.score;
  bests[gameId] = isNewBest ? { ...result, timestamp: at, plays } : { ...previous, plays };
  write(STORAGE_KEYS.gameBests, bests);
  // The first game sets a score but is not celebrated as beating anything.
  return { previousBest: previous ? previous.score : null, isNewBest: previous !== undefined && result.score > previous.score };
}

export interface GameSettings {
  difficulty: Difficulty;
  language: Language;
}

export function getGameSettings(): GameSettings {
  const saved = read<Partial<GameSettings>>(STORAGE_KEYS.gameSettings, {});
  return {
    difficulty: ['easy', 'medium', 'hard'].includes(saved.difficulty as string) ? (saved.difficulty as Difficulty) : 'easy',
    language: saved.language === 'english' ? 'english' : 'amharic',
  };
}

export function saveGameSettings(settings: GameSettings): void {
  write(STORAGE_KEYS.gameSettings, settings);
}

// ---------------------------------------------------------------- settings

export function getSavedSettings(): Partial<TestSettings> {
  return read<Partial<TestSettings>>(STORAGE_KEYS.settings, {});
}

export function saveSettings(settings: TestSettings): void {
  write(STORAGE_KEYS.settings, settings);
}

// ---------------------------------------------------------------- reset

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  try {
    const keys = [
      STORAGE_KEYS.history,
      STORAGE_KEYS.gameBests,
      STORAGE_KEYS.heritage,
      STORAGE_KEYS.heritageRounds,
      STORAGE_KEYS.gameLevels,
      'amharic-typing-pending-scores',
      STORAGE_KEYS.charStats,
      STORAGE_KEYS.activity,
      STORAGE_KEYS.daily,
      STORAGE_KEYS.lessons,
      STORAGE_KEYS.achievementsSeen,
      ...STORAGE_KEYS.legacy,
    ];
    for (const key of keys) window.localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: 'clear' }));
  } catch {
    // ignore
  }
}

/** Low-level helpers for other modules that keep their own keys in STORAGE_KEYS. */
export { read as readStored, write as writeStored };
