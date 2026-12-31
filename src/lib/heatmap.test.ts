import { describe, expect, it } from 'vitest';
import { fidelHeat, keyboardHeat, slowest } from './heatmap';
import type { CharStats } from './storage';

const stats: CharStats = {
  ሰ: { attempts: 10, mistakes: 0, timed: 10, totalMs: 3000 },
  ላ: { attempts: 10, mistakes: 1, timed: 10, totalMs: 3000 },
  ም: { attempts: 10, mistakes: 0, timed: 10, totalMs: 3000 },
  ጨ: { attempts: 10, mistakes: 4, timed: 10, totalMs: 9000 },
  ቀ: { attempts: 2, mistakes: 2, timed: 2, totalMs: 9000 },
};

describe('letter heat map', () => {
  it('marks letters slower than the person’s usual letter, and leaves thin data empty', () => {
    const cells = fidelHeat(stats, 'speed').flatMap((r) => r.cells);
    const get = (ch: string) => cells.find((c) => c.label === ch)!;
    expect(get('ጨ').heat).toBe(1);
    expect(get('ሰ').heat).toBeCloseTo(0.25);
    expect(get('ቀ').heat).toBeNull();
    expect(slowest(cells).map((c) => c.label)).toEqual(['ጨ']);
  });

  it('rates accuracy from the share of mistakes', () => {
    const cells = fidelHeat(stats, 'accuracy').flatMap((r) => r.cells);
    expect(cells.find((c) => c.label === 'ጨ')!.heat).toBe(1);
    expect(cells.find((c) => c.label === 'ሰ')!.heat).toBe(0);
  });

  it('counts Amharic letters towards every key used to type them', () => {
    const rows = keyboardHeat(stats, 'amharic', 'speed');
    const key = (k: string) => rows.flat().find((c) => c.label === k)!;
    // ጨ is typed with C (shift + c): the c key is the slowest.
    expect(key('c').heat).toBe(1);
    expect(key('s').ms).toBe(300);
    expect(key('q').heat).toBeNull();
  });
});
