import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushScores, pendingScores, queueScore } from './offlineQueue';
import type { RankedScore } from './speedLeaderboard';

const score = { language: 'amharic', seconds: 60, wpm: 30, accuracy: 97 } as unknown as RankedScore;

describe('offline score queue', () => {
  beforeEach(() => window.localStorage.clear());

  it('keeps results made offline and sends them later', async () => {
    queueScore(score, 'Abebe', 1);
    queueScore({ ...score, wpm: 32 }, 'Abebe', 2);
    expect(pendingScores()).toHaveLength(2);
    const submit = vi.fn().mockResolvedValue(undefined);
    expect(await flushScores(submit)).toBe(2);
    expect(submit).toHaveBeenCalledTimes(2);
    expect(pendingScores()).toHaveLength(0);
  });

  it('keeps what still fails for next time', async () => {
    queueScore(score, 'Abebe');
    const submit = vi.fn().mockRejectedValue(new Error('down'));
    expect(await flushScores(submit)).toBe(0);
    expect(pendingScores()).toHaveLength(1);
  });

  it('keeps at most twenty', () => {
    for (let i = 0; i < 25; i++) queueScore({ ...score, wpm: i }, 'A', i);
    const left = pendingScores();
    expect(left).toHaveLength(20);
    expect(left[0].score.wpm).toBe(5);
  });
});
