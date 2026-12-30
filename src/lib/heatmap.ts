import { GUIDE_ROWS, keysFor } from '@/lib/input/amharicKeyboard';
import { familyForms } from '@/lib/lessons';
import type { CharStats } from '@/lib/storage';

export type HeatMetric = 'speed' | 'accuracy';

/** Fewer timed letters than this, or fewer attempts for accuracy, and a cell stays empty. */
export const MIN_TIMED = 3;
export const MIN_ATTEMPTS = 5;

export interface HeatCell {
  label: string;
  /** Average milliseconds per letter, when there is enough data. */
  ms: number | null;
  /** Share of attempts that were wrong (0 to 1), when there is enough data. */
  errorRate: number | null;
  attempts: number;
  /** 0 (best) to 1 (worst) for the chosen metric, or null with too little data. */
  heat: number | null;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

interface Totals {
  attempts: number;
  mistakes: number;
  timed: number;
  totalMs: number;
}

function cellFrom(label: string, t: Totals | undefined): Omit<HeatCell, 'heat'> {
  const ms = t && t.timed >= MIN_TIMED ? t.totalMs / t.timed : null;
  const errorRate = t && t.attempts >= MIN_ATTEMPTS ? t.mistakes / t.attempts : null;
  return { label, ms, errorRate, attempts: t?.attempts ?? 0 };
}

/**
 * Speed is judged against the person's own typical letter (the median), so the map
 * shows what slows *them* down: 1.6 times their usual time or slower is fully red.
 * Accuracy: 0% wrong is cool, 25% or more wrong is fully red.
 */
function withHeat(cells: Omit<HeatCell, 'heat'>[], metric: HeatMetric): HeatCell[] {
  const typical = median(cells.map((c) => c.ms).filter((m): m is number => m !== null));
  return cells.map((c) => {
    let heat: number | null = null;
    if (metric === 'speed' && c.ms !== null && typical > 0) heat = Math.min(1, Math.max(0, (c.ms / typical - 0.8) / 0.8));
    if (metric === 'accuracy' && c.errorRate !== null) heat = Math.min(1, c.errorRate / 0.25);
    return { ...c, heat };
  });
}

function totalsOf(stats: CharStats, ch: string): Totals | undefined {
  const s = stats[ch];
  return s ? { attempts: s.attempts, mistakes: s.mistakes, timed: s.timed ?? 0, totalMs: s.totalMs ?? 0 } : undefined;
}

/** The fidel chart: one row per consonant family, seven vowel forms each. */
export function fidelHeat(stats: CharStats, metric: HeatMetric): { family: string; cells: HeatCell[] }[] {
  const rows = GUIDE_ROWS.map(({ row }) => familyForms(row));
  const flat = withHeat(rows.flat().map((ch) => cellFrom(ch, totalsOf(stats, ch))), metric);
  return rows.map((forms, i) => ({ family: forms[0], cells: flat.slice(i * 7, i * 7 + 7) }));
}

export const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/**
 * The same data on a QWERTY keyboard. English letters are keys already; each Amharic
 * letter counts towards every key used to type it with the built-in keyboard (ሰ = s + e).
 */
export function keyboardHeat(stats: CharStats, language: 'amharic' | 'english', metric: HeatMetric): HeatCell[][] {
  const byKey = new Map<string, Totals>();
  const add = (key: string, t: Totals) => {
    const k = key.toLowerCase();
    if (!/^[a-z]$/.test(k)) return;
    const cur = byKey.get(k) ?? { attempts: 0, mistakes: 0, timed: 0, totalMs: 0 };
    byKey.set(k, { attempts: cur.attempts + t.attempts, mistakes: cur.mistakes + t.mistakes, timed: cur.timed + t.timed, totalMs: cur.totalMs + t.totalMs });
  };
  for (const ch of Object.keys(stats)) {
    const t = totalsOf(stats, ch)!;
    if (language === 'english') add(ch, t);
    else new Set([...(keysFor(ch) ?? '')].map((k) => k.toLowerCase())).forEach((k) => add(k, t));
  }
  const flat = withHeat(KEYBOARD_ROWS.join('').split('').map((k) => cellFrom(k, byKey.get(k))), metric);
  let i = 0;
  return KEYBOARD_ROWS.map((row) => row.split('').map(() => flat[i++]));
}

/** The worst few cells, worst first. */
export function slowest(cells: HeatCell[], count = 5): HeatCell[] {
  return cells
    .filter((c) => c.heat !== null && c.heat >= 0.4)
    .sort((a, b) => (b.heat ?? 0) - (a.heat ?? 0))
    .slice(0, count);
}
