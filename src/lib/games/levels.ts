import { readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';
import type { Difficulty } from '@/lib/typing/types';
import type { GameId } from './registry';

/**
 * Levels for the arcade games. Each game and difficulty has its own ladder: clearing a level
 * opens the next one, and there is always a next one, so a game is never simply finished.
 * The numbers each game asks for rise with the level (see each game's rules).
 */
export interface LevelLadder {
  /** The highest level open. */
  unlocked: number;
  /** Best score reached at each level, by level number. */
  best: Record<string, number>;
}

export type LevelStore = Record<string, LevelLadder>;

/** No ladder goes further than this, so bad saved data can never grow without end. */
export const MAX_LEVEL = 999;

/**
 * Games reach their top speed after a few levels; past that, each level still speeds things up
 * a little, up to 60% more, so a higher level is always harder than the one before.
 */
export function levelBoost(level: number): number {
  return Math.min(1.6, 1 + 0.03 * (Math.max(1, Math.floor(level)) - 1));
}

export function ladderKey(game: GameId, difficulty: Difficulty): string {
  return `${game}:${difficulty}`;
}

/** Checks saved data the same way whether it comes from this device or the account. */
export function parseLevels(value: unknown): LevelStore {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: LevelStore = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!/^[a-z-]+:(easy|medium|hard)$/.test(key) || !raw || typeof raw !== 'object') continue;
    const r = raw as { unlocked?: unknown; best?: unknown };
    const unlocked = Math.min(MAX_LEVEL, Math.max(1, Math.floor(Number(r.unlocked) || 1)));
    const best: Record<string, number> = {};
    if (r.best && typeof r.best === 'object' && !Array.isArray(r.best)) {
      for (const [level, score] of Object.entries(r.best as Record<string, unknown>)) {
        const n = Number(score);
        if (/^\d{1,3}$/.test(level) && Number.isFinite(n) && n >= 0) best[level] = Math.round(n);
      }
    }
    out[key] = { unlocked, best };
  }
  return out;
}

/** Joins two devices' ladders: the higher level open and the better score at each level. */
export function mergeLevels(a: LevelStore, b: LevelStore): LevelStore {
  const out: LevelStore = { ...a };
  for (const [key, ladder] of Object.entries(b)) {
    const cur = out[key];
    if (!cur) {
      out[key] = ladder;
      continue;
    }
    const best = { ...cur.best };
    for (const [level, score] of Object.entries(ladder.best)) best[level] = Math.max(best[level] ?? 0, score);
    out[key] = { unlocked: Math.max(cur.unlocked, ladder.unlocked), best };
  }
  return out;
}

export function getLevels(): LevelStore {
  return parseLevels(readStored<unknown>(STORAGE_KEYS.gameLevels, {}));
}

export function getLadder(game: GameId, difficulty: Difficulty): LevelLadder {
  return getLevels()[ladderKey(game, difficulty)] ?? { unlocked: 1, best: {} };
}

export interface LevelOutcome {
  /** True when this run opened the next level for the first time. */
  opened: boolean;
  /** The best score at this level before this run. */
  previousBest: number;
  ladder: LevelLadder;
}

/** Saves a finished level. A cleared level opens the one after it. */
export function saveLevelRun(game: GameId, difficulty: Difficulty, level: number, score: number, cleared: boolean): LevelOutcome {
  const store = getLevels();
  const key = ladderKey(game, difficulty);
  const before = store[key] ?? { unlocked: 1, best: {} };
  const l = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)));
  const previousBest = before.best[String(l)] ?? 0;
  const unlocked = cleared ? Math.min(MAX_LEVEL, Math.max(before.unlocked, l + 1)) : before.unlocked;
  const ladder: LevelLadder = { unlocked, best: { ...before.best, [String(l)]: Math.max(previousBest, Math.round(score)) } };
  writeStored(STORAGE_KEYS.gameLevels, { ...store, [key]: ladder });
  return { opened: unlocked > before.unlocked, previousBest, ladder };
}
