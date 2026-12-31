import { beforeEach, describe, expect, it } from 'vitest';
import {
  HERITAGE_SITES,
  getJourneyProgress,
  heritagePassage,
  isSiteOpen,
  journeyPoints,
  saveJourneyRun,
  evaluateRun,
  passRule,
  totalStars,
} from './heritage';
import { STORAGE_KEYS } from '@/lib/storage';

describe('heritage journey data', () => {
  it('has eight places, each with three facts in both languages and a UNESCO source', () => {
    expect(HERITAGE_SITES).toHaveLength(8);
    expect(new Set(HERITAGE_SITES.map((s) => s.id)).size).toBe(8);
    for (const site of HERITAGE_SITES) {
      expect(site.facts.am).toHaveLength(3);
      expect(site.facts.en).toHaveLength(3);
      for (const fact of site.facts.am) expect(fact.endsWith('።')).toBe(true);
      for (const fact of site.facts.en) expect(fact.endsWith('.')).toBe(true);
      expect(site.source).toMatch(/^https:\/\/whc\.unesco\.org\//);
    }
  });

  it('keeps the checked figures in both languages', () => {
    const facts = (id: string) => HERITAGE_SITES.find((s) => s.id === id)!.facts;
    expect(facts('aksum').en[1]).toContain('23 metres');
    expect(facts('aksum').am[1]).toContain('23 ሜትር');
    expect(facts('gondar').en.join(' ')).toContain('1636');
    expect(facts('gondar').am.join(' ')).toContain('1636');
    expect(facts('harar').en[1]).toContain('82 mosques and 102 shrines');
    expect(facts('harar').am[1]).toContain('82');
    expect(facts('tiya').en[1]).toContain('36');
    expect(facts('konso').en[0]).toContain('21 generations');
  });

  it('uses one, two or three facts by difficulty', () => {
    const aksum = HERITAGE_SITES[0];
    expect(heritagePassage(aksum, 'english', 'easy')).toBe(aksum.facts.en[0]);
    expect(heritagePassage(aksum, 'amharic', 'medium')).toBe(`${aksum.facts.am[0]} ${aksum.facts.am[1]}`);
    expect(heritagePassage(aksum, 'english', 'hard').split('. ')).toHaveLength(3);
  });
});

describe('pass rules, stars and points', () => {
  it('asks more speed along the route and more accuracy every second place, with a lower speed for Amharic', () => {
    expect(passRule(0, 'easy', 'english')).toEqual({ wpm: 10, accuracy: 85 });
    expect(passRule(0, 'medium', 'english')).toEqual({ wpm: 20, accuracy: 90 });
    expect(passRule(0, 'hard', 'english')).toEqual({ wpm: 30, accuracy: 94 });
    expect(passRule(0, 'medium', 'amharic')).toEqual({ wpm: 12, accuracy: 90 });
    expect(passRule(7, 'medium', 'english')).toEqual({ wpm: 27, accuracy: 93 });
    expect(passRule(7, 'hard', 'english').accuracy).toBe(97);
    for (let i = 1; i < HERITAGE_SITES.length; i++) {
      expect(passRule(i, 'hard', 'english').wpm).toBeGreaterThanOrEqual(passRule(i - 1, 'hard', 'english').wpm);
    }
  });

  it('passes only when both goals are met, and gives stars above the goal', () => {
    expect(evaluateRun(0, 20, 90, 'medium', 'english')).toMatchObject({ passed: true, stars: 1 });
    expect(evaluateRun(0, 25, 95, 'medium', 'english')).toMatchObject({ passed: true, stars: 2 });
    expect(evaluateRun(0, 32, 98, 'medium', 'english')).toMatchObject({ passed: true, stars: 3 });
    expect(evaluateRun(0, 40, 89, 'medium', 'english')).toMatchObject({ passed: false, stars: 0, short: { wpm: 0, accuracy: 1 } });
    expect(evaluateRun(0, 15, 100, 'medium', 'english')).toMatchObject({ passed: false, stars: 0, short: { wpm: 5, accuracy: 0 } });
    // Rounded the way the end screen shows them, so 19.6 WPM at 89.5% counts as 20 at 90%.
    expect(evaluateRun(0, 19.6, 89.5, 'medium', 'english').passed).toBe(true);
  });

  it('scores net speed', () => {
    expect(journeyPoints(30, 100)).toBe(300);
    expect(journeyPoints(30, 90)).toBe(270);
    expect(journeyPoints(0, 0)).toBe(0);
  });
});

describe('journey progress', () => {
  beforeEach(() => window.localStorage.clear());

  it('opens the first place only, then the next one after a pass', () => {
    expect(isSiteOpen(0, {})).toBe(true);
    expect(isSiteOpen(1, {})).toBe(false);
    const missed = saveJourneyRun('aksum', 5, 95, 'easy', 'english');
    expect(missed).toMatchObject({ passed: false, stars: 0, opened: null, next: null });
    expect(isSiteOpen(1, getJourneyProgress())).toBe(false);
    const run = saveJourneyRun('aksum', 13, 95, 'easy', 'english');
    expect(run.stars).toBe(2);
    expect(run.gained).toBe(2);
    expect(run.opened?.id).toBe('simien');
    expect(run.next?.id).toBe('simien');
    expect(isSiteOpen(1, getJourneyProgress())).toBe(true);
  });

  it('has no next place after the last one', () => {
    expect(saveJourneyRun('konso', 60, 100, 'easy', 'english')).toMatchObject({ passed: true, next: null });
  });

  it('keeps the best stars and counts plays', () => {
    saveJourneyRun('aksum', 30, 100, 'easy');
    const worse = saveJourneyRun('aksum', 5, 80, 'easy');
    expect(worse.stars).toBe(0);
    expect(worse.gained).toBe(0);
    expect(worse.opened).toBeNull();
    const progress = getJourneyProgress();
    expect(progress.aksum).toEqual({ stars: 3, bestWpm: 30, plays: 2 });
    expect(totalStars(progress)).toBe(3);
  });

  it('ignores damaged saved data', () => {
    window.localStorage.setItem(STORAGE_KEYS.heritage, JSON.stringify({ aksum: { stars: 9, bestWpm: 'x' }, nowhere: { stars: 3 } }));
    expect(getJourneyProgress()).toEqual({ aksum: { stars: 3, bestWpm: 0, plays: 0 } });
    window.localStorage.setItem(STORAGE_KEYS.heritage, '[1,2]');
    expect(getJourneyProgress()).toEqual({});
  });
});
