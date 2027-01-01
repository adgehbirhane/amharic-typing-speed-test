import type { DailyResult } from '@/lib/daily';
import type { Activity, CharStat, CharStats, GameBest } from '@/lib/storage';
import type { HistoryEntry, Language } from '@/lib/typing/types';
import { mergeLevels, parseLevels, type LevelStore } from '@/lib/games/levels';

/**
 * What is kept in the account. Counts that add up over time (practice minutes,
 * letter statistics) are stored per device, so two devices never count the same
 * minute twice however often they sync. Everything else merges by its own rule.
 */
export interface Additive {
  activity: Activity;
  charStats: Partial<Record<Language, CharStats>>;
}

export interface Prefs {
  settings?: unknown;
  options?: unknown;
  goal?: number;
  onboarding?: unknown;
  profileName?: string;
  /** Difficulty and language picked for the games. */
  gameSettings?: unknown;
}

/** The heritage journey's record for one place. */
export interface PlaceRecord {
  stars: number;
  bestWpm: number;
  plays: number;
}

export interface LessonsData {
  unlocked?: number;
  targetCpm?: number;
  rounds?: number;
}

export interface Snapshot {
  version: 1;
  devices: Record<string, Additive>;
  history: HistoryEntry[];
  gameBests: Record<string, GameBest>;
  daily: Record<string, DailyResult>;
  lessons: LessonsData | null;
  achievementsSeen: { badges: string[]; level?: number } | null;
  /** Heritage journey: stars, best speed and plays for each place. */
  heritage: Record<string, PlaceRecord>;
  /** Heritage journey rounds after the first, by round number. */
  heritageRounds: Record<string, Record<string, PlaceRecord>>;
  /** Levels opened in the arcade games. */
  gameLevels: LevelStore;
  prefs: Prefs;
  /** When the preferences last changed, so the newest wins. */
  prefsAt: number;
}

export const MAX_HISTORY = 500;

export const EMPTY_ADDITIVE: Additive = { activity: {}, charStats: {} };

export function emptySnapshot(): Snapshot {
  return { version: 1, devices: {}, history: [], gameBests: {}, daily: {}, lessons: null, achievementsSeen: null, heritage: {}, heritageRounds: {}, gameLevels: {}, prefs: {}, prefsAt: 0 };
}

// ------------------------------------------------------------------ additive data

function addStat(a: CharStat | undefined, b: CharStat | undefined, sign: 1 | -1): CharStat {
  const v = (x: number | undefined) => x ?? 0;
  return {
    attempts: Math.max(0, v(a?.attempts) + sign * v(b?.attempts)),
    mistakes: Math.max(0, v(a?.mistakes) + sign * v(b?.mistakes)),
    timed: Math.max(0, v(a?.timed) + sign * v(b?.timed)),
    totalMs: Math.max(0, v(a?.totalMs) + sign * v(b?.totalMs)),
  };
}

function combine(a: Additive, b: Additive, sign: 1 | -1): Additive {
  const activity: Activity = { ...a.activity };
  for (const [day, s] of Object.entries(b.activity)) {
    const next = Math.max(0, (activity[day] ?? 0) + sign * s);
    if (next > 0) activity[day] = next;
    else delete activity[day];
  }
  const charStats: Partial<Record<Language, CharStats>> = {};
  for (const lang of ['amharic', 'english'] as Language[]) {
    const left = a.charStats[lang] ?? {};
    const right = b.charStats[lang] ?? {};
    const out: CharStats = {};
    for (const ch of new Set([...Object.keys(left), ...Object.keys(right)])) {
      const s = addStat(left[ch], right[ch], sign);
      if (s.attempts > 0) out[ch] = s;
    }
    if (Object.keys(out).length) charStats[lang] = out;
  }
  return { activity, charStats };
}

export const addAdditive = (a: Additive, b: Additive) => combine(a, b, 1);
export const subtractAdditive = (a: Additive, b: Additive) => combine(a, b, -1);

/** Everything the other devices have counted. */
export function othersTotal(devices: Record<string, Additive>, me: string): Additive {
  return Object.entries(devices)
    .filter(([id]) => id !== me)
    .reduce((sum, [, d]) => addAdditive(sum, d), EMPTY_ADDITIVE);
}

// ------------------------------------------------------------------ shared data

export function mergeHistory(a: HistoryEntry[], b: HistoryEntry[]): HistoryEntry[] {
  const byId = new Map<string, HistoryEntry>();
  for (const h of [...a, ...b]) if (h && typeof h.id === 'string') byId.set(h.id, h);
  return [...byId.values()].sort((x, y) => x.timestamp - y.timestamp).slice(-MAX_HISTORY);
}

export function mergeGameBests(a: Record<string, GameBest>, b: Record<string, GameBest>): Record<string, GameBest> {
  const out: Record<string, GameBest> = { ...a };
  for (const [id, best] of Object.entries(b)) {
    const cur = out[id];
    if (!cur) out[id] = best;
    else {
      const winner = best.score > cur.score ? best : cur;
      out[id] = { ...winner, plays: Math.max(cur.plays, best.plays) };
    }
  }
  return out;
}

/** The first attempt of a day stays the official one, wherever it was typed. */
export function mergeDaily(a: Record<string, DailyResult>, b: Record<string, DailyResult>): Record<string, DailyResult> {
  const out: Record<string, DailyResult> = { ...a };
  for (const [day, r] of Object.entries(b)) {
    const cur = out[day];
    if (!cur) out[day] = r;
    else {
      const official = r.at < cur.at ? r : cur;
      out[day] = { ...official, bestWpm: Math.max(cur.bestWpm, r.bestWpm), attempts: Math.max(cur.attempts, r.attempts) };
    }
  }
  return out;
}

function mergeLessons(a: LessonsData | null, b: LessonsData | null, bNewer: boolean): LessonsData | null {
  if (!a || !b) return a ?? b;
  return {
    unlocked: Math.max(a.unlocked ?? 0, b.unlocked ?? 0),
    rounds: Math.max(a.rounds ?? 0, b.rounds ?? 0),
    targetCpm: bNewer ? (b.targetCpm ?? a.targetCpm) : (a.targetCpm ?? b.targetCpm),
  };
}

/** Each place keeps its best stars and speed from any device, and the most plays counted. */
export function mergeHeritage(a: Record<string, PlaceRecord>, b: Record<string, PlaceRecord>): Record<string, PlaceRecord> {
  const out: Record<string, PlaceRecord> = { ...a };
  for (const [id, r] of Object.entries(b)) {
    const cur = out[id];
    out[id] = cur
      ? { stars: Math.max(cur.stars, r.stars), bestWpm: Math.max(cur.bestWpm, r.bestWpm), plays: Math.max(cur.plays, r.plays) }
      : r;
  }
  return out;
}

export function mergeRounds(
  a: Record<string, Record<string, PlaceRecord>>,
  b: Record<string, Record<string, PlaceRecord>>,
): Record<string, Record<string, PlaceRecord>> {
  const out: Record<string, Record<string, PlaceRecord>> = { ...a };
  for (const [round, places] of Object.entries(b)) out[round] = mergeHeritage(out[round] ?? {}, places);
  return out;
}

function parseRounds(value: unknown): Record<string, Record<string, PlaceRecord>> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: Record<string, Record<string, PlaceRecord>> = {};
  for (const [round, places] of Object.entries(value as Record<string, unknown>)) {
    if (/^\d{1,4}$/.test(round) && Number(round) >= 2) out[round] = parsePlaces(places);
  }
  return out;
}

function parsePlaces(value: unknown): Record<string, PlaceRecord> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: Record<string, PlaceRecord> = {};
  const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
  for (const [id, r] of Object.entries(value as Record<string, Record<string, unknown>>)) {
    if (r && typeof r === 'object') out[id] = { stars: Math.min(3, n(r.stars)), bestWpm: n(r.bestWpm), plays: n(r.plays) };
  }
  return out;
}

function mergeSeen(a: Snapshot['achievementsSeen'], b: Snapshot['achievementsSeen']): Snapshot['achievementsSeen'] {
  if (!a || !b) return a ?? b;
  return { badges: [...new Set([...a.badges, ...b.badges])], level: Math.max(a.level ?? 1, b.level ?? 1) };
}

/**
 * Brings this device's snapshot and the account's together. `device` is this device's
 * id: its own counts replace what the account held for it.
 */
export function mergeSnapshots(local: Snapshot, remote: Snapshot, device: string): Snapshot {
  const remoteNewer = remote.prefsAt > local.prefsAt;
  return {
    version: 1,
    devices: { ...remote.devices, [device]: local.devices[device] ?? EMPTY_ADDITIVE },
    history: mergeHistory(remote.history, local.history),
    gameBests: mergeGameBests(remote.gameBests, local.gameBests),
    daily: mergeDaily(remote.daily, local.daily),
    lessons: mergeLessons(local.lessons, remote.lessons, remoteNewer),
    achievementsSeen: mergeSeen(local.achievementsSeen, remote.achievementsSeen),
    heritage: mergeHeritage(remote.heritage, local.heritage),
    heritageRounds: mergeRounds(remote.heritageRounds, local.heritageRounds),
    gameLevels: mergeLevels(remote.gameLevels, local.gameLevels),
    prefs: remoteNewer ? { ...local.prefs, ...remote.prefs } : { ...remote.prefs, ...local.prefs },
    prefsAt: Math.max(local.prefsAt, remote.prefsAt),
  };
}

/** Accepts only what looks like a snapshot, so a bad row can never wipe local data. */
export function parseSnapshot(value: unknown): Snapshot {
  const v = value as Partial<Snapshot> | null;
  if (!v || typeof v !== 'object' || v.version !== 1) return emptySnapshot();
  return {
    version: 1,
    devices: v.devices && typeof v.devices === 'object' ? v.devices : {},
    history: Array.isArray(v.history) ? v.history : [],
    gameBests: v.gameBests && typeof v.gameBests === 'object' ? v.gameBests : {},
    daily: v.daily && typeof v.daily === 'object' ? v.daily : {},
    lessons: v.lessons ?? null,
    achievementsSeen: v.achievementsSeen && Array.isArray(v.achievementsSeen.badges) ? v.achievementsSeen : null,
    heritage: parsePlaces(v.heritage),
    heritageRounds: parseRounds(v.heritageRounds),
    gameLevels: parseLevels(v.gameLevels),
    prefs: v.prefs && typeof v.prefs === 'object' ? v.prefs : {},
    prefsAt: typeof v.prefsAt === 'number' ? v.prefsAt : 0,
  };
}
