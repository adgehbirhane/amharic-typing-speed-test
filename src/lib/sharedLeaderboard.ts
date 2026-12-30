import { getSupabase, supabaseConfigured } from '@/lib/supabase/config';

export interface BoardEntry {
  name: string;
  wpm: number;
  accuracy: number;
  mine: boolean;
}

/**
 * The daily challenge's shared leaderboard: everyone's official score for a day.
 * Personal history stays on the device (see dailyLeaderboard.ts); this only adds
 * the public ranking, and only when a server is set up.
 */
export interface SharedScore {
  wpm: number;
  accuracy: number;
  elapsedMs: number;
  /** Correctly typed characters. */
  chars: number;
}

export interface SharedLeaderboard {
  readonly available: boolean;
  /** Sends the official (first) score of a day. The server keeps one per person per day. */
  submit: (day: string, score: SharedScore, name: string) => Promise<void>;
  /** The best scores of a day, fastest first. */
  top: (day: string, limit?: number) => Promise<BoardEntry[]>;
}

export const noSharedLeaderboard: SharedLeaderboard = {
  available: false,
  submit: async () => {},
  top: async () => [],
};

/** A private, anonymous account for this browser, so the server can keep one score per person. */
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

export const supabaseSharedLeaderboard: SharedLeaderboard = {
  get available() {
    return supabaseConfigured();
  },
  async submit(day, score, name) {
    const db = await signedIn();
    if (!db) return;
    const { error } = await db.rpc('submit_daily_score', {
      p_day: day,
      p_wpm: score.wpm,
      p_accuracy: score.accuracy,
      p_elapsed_ms: score.elapsedMs,
      p_chars: score.chars,
      p_name: name,
    });
    if (error) throw error;
  },
  async top(day, limit = 10) {
    // Reading the board needs no account.
    const db = await getSupabase();
    if (!db) return [];
    const { data: session } = await db.auth.getSession();
    const myId = session.session?.user.id;
    const { data, error } = await db
      .from('daily_scores')
      .select('user_id, name, wpm, accuracy')
      .eq('day', day)
      .order('wpm', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((row) => ({
      name: row.name as string,
      wpm: row.wpm as number,
      accuracy: row.accuracy as number,
      mine: !!myId && row.user_id === myId,
    }));
  },
};

export function sharedLeaderboard(): SharedLeaderboard {
  return supabaseSharedLeaderboard.available ? supabaseSharedLeaderboard : noSharedLeaderboard;
}
