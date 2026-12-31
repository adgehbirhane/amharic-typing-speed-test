import typingTexts from '@/data/typing-texts.json';
import { normalizeText } from '@/lib/typing/text';

/**
 * The daily challenge: the same Amharic passage for everyone on a given day.
 * It is worked out from the date alone, so no server is needed.
 */

/** Day 1 of the challenge. */
export const DAILY_EPOCH = '2026-12-30';

interface Passage {
  id: string;
  text: string;
}

function amharicPassages(): string[] {
  const time = (typingTexts as unknown as { amharic: { time: Record<string, Passage[]> } }).amharic.time;
  return [...time.easy, ...time.medium, ...time.hard].map((p) => normalizeText(p.text));
}

/** Small, fast seeded random generator (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function utcDays(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/** Challenge number for a local day, starting at 1 on DAILY_EPOCH. */
export function challengeNumber(day: string): number {
  return utcDays(day) - utcDays(DAILY_EPOCH) + 1;
}

/**
 * The passage for a day. Passages go round in a shuffled order that changes
 * every cycle, so the same one never comes up two days in a row.
 */
export function dailyPassage(day: string): string {
  const passages = amharicPassages();
  const n = passages.length;
  const index = Math.max(0, utcDays(day));
  const cycle = Math.floor(index / n);
  const order = passages.map((_, i) => i);
  const random = seededRandom(cycle * 7919 + 17);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return passages[order[index % n]];
}

export interface DailyResult {
  day: string;
  /** The first attempt of the day is the one that counts. */
  wpm: number;
  accuracy: number;
  bestWpm: number;
  attempts: number;
  at: number;
  /** Length and correct characters of the official attempt, for the shared board's checks. */
  elapsedMs?: number;
  chars?: number;
}

/** Text to share a result, like the daily word games do. */
export function shareText(result: Pick<DailyResult, 'day' | 'wpm' | 'accuracy'>, url: string, locale: 'am' | 'en' = 'am'): string {
  if (locale === 'en') {
    return `Amharic typing test · Daily challenge #${challengeNumber(result.day)}\n⌨️ ${Math.round(result.wpm)} WPM · 🎯 ${Math.round(result.accuracy)}%\n${url}`;
  }
  return `አማርኛን እንጻፍ · ዕለታዊ ፈተና #${challengeNumber(result.day)}\n⌨️ ${Math.round(result.wpm)} ቃላት በደቂቃ · 🎯 ${Math.round(result.accuracy)}%\n${url}`;
}
