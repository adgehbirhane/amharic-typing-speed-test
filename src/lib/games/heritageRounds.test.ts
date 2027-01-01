import { beforeEach, describe, expect, it } from 'vitest';
import {
  getJourneyProgress,
  HERITAGE_SITES,
  heritagePassage,
  highestRound,
  MAX_GOAL_WPM,
  passRule,
  roundComplete,
  saveJourneyRun,
} from './heritage';
import { mergeRounds, parseSnapshot } from '@/lib/sync/merge';

function passAll(round: number) {
  // Fast, clean runs pass every place.
  for (const site of HERITAGE_SITES) saveJourneyRun(site.id, 200, 100, 'easy', 'english', round);
}

describe('heritage journey rounds', () => {
  beforeEach(() => window.localStorage.clear());

  it('asks more each round: 15% faster, a point more accuracy, and a longer passage', () => {
    expect(passRule(0, 'medium', 'english', 1)).toEqual({ wpm: 20, accuracy: 90 });
    expect(passRule(0, 'medium', 'english', 2)).toEqual({ wpm: 23, accuracy: 91 });
    expect(passRule(0, 'medium', 'english', 3)).toEqual({ wpm: 26, accuracy: 92 });
    expect(passRule(0, 'medium', 'amharic', 2)).toEqual({ wpm: 14, accuracy: 91 });
    const aksum = HERITAGE_SITES[0];
    expect(heritagePassage(aksum, 'english', 'easy', 1)).toBe(aksum.facts.en[0]);
    expect(heritagePassage(aksum, 'english', 'easy', 2)).toBe(`${aksum.facts.en[0]} ${aksum.facts.en[1]}`);
    expect(heritagePassage(aksum, 'english', 'easy', 9).split('. ')).toHaveLength(3);
  });

  it('keeps goals at a top typist’s pace and accuracy fair however far someone goes', () => {
    const far = passRule(7, 'hard', 'english', 60);
    expect(far.wpm).toBe(MAX_GOAL_WPM);
    expect(far.accuracy).toBe(98);
    expect(passRule(7, 'hard', 'amharic', 60).wpm).toBe(Math.round(MAX_GOAL_WPM * 0.6));
  });

  it('opens the next round after the last place and always has one more', () => {
    expect(highestRound()).toBe(1);
    for (const site of HERITAGE_SITES.slice(0, -1)) saveJourneyRun(site.id, 200, 100, 'easy', 'english', 1);
    const last = saveJourneyRun(HERITAGE_SITES.at(-1)!.id, 200, 100, 'easy', 'english', 1);
    expect(last).toMatchObject({ passed: true, roundDone: true, nextRound: 2 });
    expect(last.next?.id).toBe(HERITAGE_SITES[0].id);
    expect(highestRound()).toBe(2);
    // Round 2 is kept apart from round 1 and starts empty.
    expect(getJourneyProgress(2)).toEqual({});
    expect(roundComplete(1)).toBe(true);
    passAll(2);
    expect(highestRound()).toBe(3);
  });

  it('says when a run beats the best at a place', () => {
    saveJourneyRun('aksum', 20, 100, 'easy', 'english', 1);
    const again = saveJourneyRun('aksum', 30, 100, 'easy', 'english', 1);
    expect(again.previousBest).toBe(20);
    expect(getJourneyProgress(1).aksum?.bestWpm).toBe(30);
  });

  it('syncs rounds with the account, keeping the best from each device', () => {
    const merged = mergeRounds({ '2': { aksum: { stars: 1, bestWpm: 20, plays: 1 } } }, { '2': { aksum: { stars: 3, bestWpm: 18, plays: 2 } }, '3': { aksum: { stars: 1, bestWpm: 25, plays: 1 } } });
    expect(merged['2'].aksum).toEqual({ stars: 3, bestWpm: 20, plays: 2 });
    expect(merged['3'].aksum.bestWpm).toBe(25);
    expect(parseSnapshot({ version: 1, heritageRounds: { '1': {}, x: {}, '2': { aksum: { stars: 5 } } } }).heritageRounds).toEqual({
      '2': { aksum: { stars: 3, bestWpm: 0, plays: 0 } },
    });
  });
});
