import { beforeEach, describe, expect, it } from 'vitest';
import { exportData } from './dataExport';
import { accountStats } from './accountStats';

describe('downloading your data', () => {
  beforeEach(() => window.localStorage.clear());

  it('puts everything from this device in one dated JSON file', () => {
    window.localStorage.setItem('amharic-typing-history', JSON.stringify([{ id: 'a', timestamp: 5, wpm: 33, accuracy: 97 }]));
    window.localStorage.setItem('amharic-typing-heritage', JSON.stringify({ aksum: { stars: 2, bestWpm: 20, plays: 1 } }));
    const { filename, json } = exportData(new Date('2027-01-01T10:00:00Z'));
    expect(filename).toBe('amharic-typing-data-2027-01-01.json');
    const data = JSON.parse(json);
    expect(data.format).toBe('amharic-typing-export/1');
    expect(data.history[0].id).toBe('a');
    expect(data.heritage.aksum.stars).toBe(2);
  });
});

describe('profile stats', () => {
  beforeEach(() => window.localStorage.clear());

  it('works out best speed from default timed tests, recent averages and places visited', () => {
    const history = [
      { id: 'a', timestamp: 1, wpm: 80, accuracy: 90, mode: 'time' as const, difficulty: 'hard' as const },
      { id: 'b', timestamp: 2, wpm: 40.4, accuracy: 96, mode: 'time' as const, difficulty: 'medium' as const },
      { id: 'c', timestamp: 3, wpm: 30, accuracy: 100, mode: 'words' as const },
    ];
    window.localStorage.setItem('amharic-typing-heritage', JSON.stringify({ aksum: { stars: 1 }, simien: { stars: 0 } }));
    const s = accountStats(history);
    expect(s.tests).toBe(3);
    expect(s.bestWpm).toBe(40);
    expect(s.recentWpm).toBe(50);
    expect(s.placesVisited).toBe(1);
    expect(s.firstTestAt).toBe(1);
  });

  it('is calm with no history', () => {
    expect(accountStats([])).toMatchObject({ tests: 0, bestWpm: 0, recentWpm: 0, firstTestAt: null });
  });
});
