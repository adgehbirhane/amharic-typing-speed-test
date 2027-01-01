import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabase, supabaseConfigured } from '@/lib/supabase/config';
import { toServiceError } from '@/lib/supabase/errors';
import { getHistory } from '@/lib/storage';
import type { HistoryEntry, Language, TestSettings, TypingResult } from '@/lib/typing/types';

/** Ranked test lengths, as on Monkeytype. */
export const RANKED_SECONDS = [15, 60] as const;
export type RankedSeconds = (typeof RANKED_SECONDS)[number];
export type BoardPeriod = 'daily' | 'alltime';
/** Results below this accuracy are not ranked. */
export const MIN_RANKED_ACCURACY = 75;

export interface BoardRow {
  rank: number;
  name: string;
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  at: string;
  mine: boolean;
  /** The account's photo, when signed in with Google and the person shows it. */
  avatar?: string;
}

export interface BoardQuery {
  language: Language;
  seconds: RankedSeconds;
  period: BoardPeriod;
}

export interface RankedScore {
  language: Language;
  seconds: RankedSeconds;
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  /** Correctly typed characters, for the server's speed check. */
  chars: number;
}

export interface SpeedLeaderboard {
  readonly available: boolean;
  submit: (score: RankedScore, name: string) => Promise<void>;
  /** The top rows, plus the person's own row if they are further down. */
  board: (query: BoardQuery, limit?: number) => Promise<{ rows: BoardRow[]; size: number }>;
}

/** Whether a finished test counts for the board: timed 15 or 60 seconds, default texts, 75% accuracy. */
export function rankedScore(settings: TestSettings, result: TypingResult): RankedScore | null {
  if (settings.mode !== 'time' || !(RANKED_SECONDS as readonly number[]).includes(settings.duration)) return null;
  if (settings.difficulty !== 'medium' || (settings.topic && settings.topic !== 'general')) return null;
  if (result.accuracy < MIN_RANKED_ACCURACY || result.wpm < 1) return null;
  return {
    language: settings.language,
    seconds: settings.duration as RankedSeconds,
    wpm: Math.round(result.wpm),
    raw: Math.round(result.rawWpm),
    accuracy: Math.round(result.accuracy * 100) / 100,
    consistency: Math.round(result.consistency * 100) / 100,
    chars: result.correctChars,
  };
}

async function signedIn() {
  const db = await getSupabase();
  if (!db) return null;
  const { data } = await db.auth.getSession();
  if (!data.session) {
    const { error } = await db.auth.signInAnonymously();
    if (error) throw error;
  }
  return db;
}

export const supabaseSpeedLeaderboard: SpeedLeaderboard = {
  get available() {
    return supabaseConfigured();
  },
  async submit(score, name) {
    const db = await signedIn();
    if (!db) return;
    const { error } = await db.rpc('submit_speed_score', {
      p_language: score.language,
      p_seconds: score.seconds,
      p_wpm: score.wpm,
      p_raw: score.raw,
      p_accuracy: score.accuracy,
      p_consistency: score.consistency,
      p_chars: score.chars,
      p_name: name,
    });
    if (error) throw toServiceError(error);
  },
  async board(query, limit = 50) {
    const db = await getSupabase();
    if (!db) return { rows: [], size: 0 };
    try {
      return await readBoard(db, query, limit);
    } catch (error) {
      const failure = toServiceError(error);
      // A saved sign-in that the server no longer accepts: the board needs no sign-in, so drop it and read again.
      if (failure.problem === 'session') {
        await db.auth.signOut({ scope: 'local' }).catch(() => {});
        return readBoard(db, query, limit).catch((e) => {
          throw toServiceError(e);
        });
      }
      throw failure;
    }
  },
};

async function readBoard(db: SupabaseClient, query: BoardQuery, limit: number): Promise<{ rows: BoardRow[]; size: number }> {
  const args = { p_language: query.language, p_seconds: query.seconds, p_period: query.period };
  const [rows, size] = await Promise.all([db.rpc('speed_board', { ...args, p_limit: limit }), db.rpc('speed_board_size', args)]);
  if (rows.error) throw toServiceError(rows.error, rows.status);
  if (size.error) throw toServiceError(size.error, size.status);
  return {
    rows: ((rows.data ?? []) as Record<string, unknown>[]).map((r) => ({
      rank: Number(r.rank),
      name: String(r.name),
      wpm: Number(r.wpm),
      raw: Number(r.raw),
      accuracy: Number(r.accuracy),
      consistency: Number(r.consistency),
      at: String(r.created_at),
      mine: r.mine === true,
      ...(typeof r.avatar_url === 'string' && r.avatar_url.startsWith('https://') ? { avatar: r.avatar_url } : {}),
    })),
    size: Number(size.data ?? 0),
  };
}

export const noSpeedLeaderboard: SpeedLeaderboard = {
  available: false,
  submit: async () => {},
  board: async () => ({ rows: [], size: 0 }),
};

export function speedLeaderboard(): SpeedLeaderboard {
  return supabaseSpeedLeaderboard.available ? supabaseSpeedLeaderboard : noSpeedLeaderboard;
}

/** This device's own best ranked results, for when there is no shared board. */
export function localBests(query: BoardQuery, history: HistoryEntry[] = getHistory(), now = new Date()): HistoryEntry[] {
  const todayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return history
    .filter(
      (h) =>
        h.mode === 'time' &&
        h.length === query.seconds &&
        (h.language ?? 'amharic') === query.language &&
        h.accuracy >= MIN_RANKED_ACCURACY &&
        (h.difficulty ?? 'medium') === 'medium' &&
        (query.period === 'alltime' || h.timestamp >= todayStart),
    )
    .sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy)
    .slice(0, 10);
}
