import { beforeEach, describe, expect, it } from 'vitest';
import { getLadder, MAX_LEVEL, mergeLevels, parseLevels, saveLevelRun } from './levels';
import { mergeSnapshots, parseSnapshot } from '@/lib/sync/merge';
import { clearAllData, STORAGE_KEYS } from '@/lib/storage';

beforeEach(() => localStorage.clear());

describe('game levels', () => {
  it('starts at level 1 and opens the next level only when one is cleared', () => {
    expect(getLadder('car-race', 'easy')).toEqual({ unlocked: 1, best: {} });
    expect(saveLevelRun('car-race', 'easy', 1, 20, false).opened).toBe(false);
    expect(getLadder('car-race', 'easy').unlocked).toBe(1);
    const won = saveLevelRun('car-race', 'easy', 1, 25, true);
    expect(won.opened).toBe(true);
    expect(won.previousBest).toBe(20);
    expect(getLadder('car-race', 'easy')).toEqual({ unlocked: 2, best: { '1': 25 } });
    // Winning an older level again opens nothing new and keeps the better score.
    const again = saveLevelRun('car-race', 'easy', 1, 18, true);
    expect(again.opened).toBe(false);
    expect(getLadder('car-race', 'easy').best['1']).toBe(25);
  });

  it('keeps each difficulty and game on its own ladder', () => {
    saveLevelRun('car-race', 'easy', 1, 20, true);
    expect(getLadder('car-race', 'hard').unlocked).toBe(1);
    expect(getLadder('word-rain', 'easy').unlocked).toBe(1);
  });

  it('never goes past the top level', () => {
    saveLevelRun('car-race', 'easy', MAX_LEVEL, 50, true);
    expect(getLadder('car-race', 'easy').unlocked).toBe(MAX_LEVEL);
  });

  it('ignores bad saved data', () => {
    expect(parseLevels(null)).toEqual({});
    expect(parseLevels([1])).toEqual({});
    const parsed = parseLevels({
      'car-race:easy': { unlocked: 1e9, best: { '2': 30, x: 5, '3': -1 } },
      'bad key': { unlocked: 3 },
      'word-rain:medium': { unlocked: 'nope' },
    });
    expect(parsed).toEqual({ 'car-race:easy': { unlocked: MAX_LEVEL, best: { '2': 30 } }, 'word-rain:medium': { unlocked: 1, best: {} } });
  });

  it('joins two devices: the higher level and the better score win', () => {
    const merged = mergeLevels(
      { 'car-race:easy': { unlocked: 3, best: { '1': 20, '2': 30 } } },
      { 'car-race:easy': { unlocked: 2, best: { '1': 25 } }, 'word-rain:hard': { unlocked: 4, best: {} } },
    );
    expect(merged['car-race:easy']).toEqual({ unlocked: 3, best: { '1': 25, '2': 30 } });
    expect(merged['word-rain:hard'].unlocked).toBe(4);
  });

  it('travels with the account snapshot and is cleared with the rest of the data', () => {
    const a = parseSnapshot({ version: 1, gameLevels: { 'car-race:easy': { unlocked: 2, best: {} } } });
    const b = parseSnapshot({ version: 1, gameLevels: { 'car-race:easy': { unlocked: 5, best: {} } } });
    expect(mergeSnapshots(a, b, 'dev').gameLevels['car-race:easy'].unlocked).toBe(5);
    saveLevelRun('car-race', 'easy', 1, 20, true);
    clearAllData();
    expect(localStorage.getItem(STORAGE_KEYS.gameLevels)).toBeNull();
  });
});
