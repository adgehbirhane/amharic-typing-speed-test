import type { RankedScore } from '@/lib/speedLeaderboard';
import { readStored, writeStored } from '@/lib/storage';

/**
 * Leaderboard results finished while offline wait here and are sent once the device is
 * back online. Only ranked results are kept, at most a few, oldest dropped first.
 */
const KEY = 'amharic-typing-pending-scores';
const MAX = 20;

export interface PendingScore {
  score: RankedScore;
  name: string;
  at: number;
}

export function pendingScores(): PendingScore[] {
  const raw = readStored<unknown>(KEY, []);
  return Array.isArray(raw) ? (raw.filter((p) => p && typeof p === 'object' && 'score' in p && 'name' in p) as PendingScore[]) : [];
}

export function queueScore(score: RankedScore, name: string, at = Date.now()): void {
  writeStored(KEY, [...pendingScores(), { score, name, at }].slice(-MAX));
}

/** Sends what is waiting; anything that still fails stays for next time. Returns how many went. */
export async function flushScores(submit: (score: RankedScore, name: string) => Promise<void>): Promise<number> {
  const waiting = pendingScores();
  if (waiting.length === 0) return 0;
  const left: PendingScore[] = [];
  let sent = 0;
  for (const item of waiting) {
    try {
      await submit(item.score, item.name);
      sent++;
    } catch {
      left.push(item);
    }
  }
  writeStored(KEY, left);
  return sent;
}
