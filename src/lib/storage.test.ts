import { describe, expect, it } from 'vitest';
import { addHistory, clearAllData, getHistory, getSavedSettings, personalBest, saveSettings, STORAGE_KEYS } from './storage';

describe('history', () => {
  it('saves and reads tests', () => {
    addHistory({ wpm: 30, accuracy: 95, mode: 'time', length: 30, language: 'amharic' }, 1000);
    addHistory({ wpm: 40, accuracy: 90, mode: 'time', length: 30, language: 'amharic' }, 2000);
    const history = getHistory();
    expect(history).toHaveLength(2);
    expect(history[1].wpm).toBe(40);
    expect(history[0].id).not.toBe(history[1].id);
  });

  it('finds the personal best for the same kind of test only', () => {
    addHistory({ wpm: 30, accuracy: 95, mode: 'time', length: 30, language: 'amharic' });
    addHistory({ wpm: 80, accuracy: 95, mode: 'time', length: 15, language: 'amharic' });
    addHistory({ wpm: 60, accuracy: 95, mode: 'time', length: 30, language: 'english' });
    expect(personalBest({ mode: 'time', length: 30, language: 'amharic' })).toBe(30);
    expect(personalBest({ mode: 'words', length: 25, language: 'amharic' })).toBeNull();
  });

  it('keeps old entries saved by the previous version', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.history,
      JSON.stringify([{ id: '1', wpm: 12, accuracy: 80, timestamp: 1 }, { broken: true }]),
    );
    expect(getHistory()).toHaveLength(1);
  });

  it('survives corrupted storage', () => {
    window.localStorage.setItem(STORAGE_KEYS.history, '{not json');
    expect(getHistory()).toEqual([]);
  });

  it('clears everything', () => {
    addHistory({ wpm: 30, accuracy: 95 });
    clearAllData();
    expect(getHistory()).toEqual([]);
  });
});

describe('settings', () => {
  it('round-trips settings', () => {
    const settings = { mode: 'words', duration: 30, wordCount: 50, difficulty: 'hard', language: 'english' } as const;
    saveSettings(settings);
    expect(getSavedSettings()).toEqual(settings);
  });
});
