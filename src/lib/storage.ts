import type { Difficulty, HistoryEntry, Language, TestSettings } from '@/lib/typing/types';

/**
 * Everything is kept in this browser's localStorage: there are no accounts and
 * no server, so results never leave the device.
 */
export const STORAGE_KEYS = {
  history: 'amharic-typing-history',
  settings: 'amharic-typing-settings',
  gameBests: 'amharic-typing-game-bests',
  gameSettings: 'amharic-typing-game-settings',
  /** Old keys from earlier versions, removed by "clear history". */
  legacy: ['amharic-typing-leaderboard', 'amharic-typing-preferences'],
} as const;

const MAX_HISTORY = 500;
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

function write(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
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
    Number.isFinite(v.wpm)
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
    const keys = [STORAGE_KEYS.history, STORAGE_KEYS.gameBests, ...STORAGE_KEYS.legacy];
    for (const key of keys) window.localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: 'clear' }));
  } catch {
    // ignore
  }
}
