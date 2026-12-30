import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LESSON_STATE,
  familyOf,
  familyStats,
  finishRound,
  focusFamily,
  getLessonState,
  LADDER,
  lessonText,
  saveLessonState,
  START_FAMILIES,
} from './lessons';

function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('families', () => {
  it('maps every form, including ቋ-style letters, to its family', () => {
    expect(familyOf('ሳ')).toBe(0x1230);
    expect(familyOf('ስ')).toBe(0x1230);
    expect(familyOf('ቋ')).toBe(0x1240);
    expect(familyOf('ጓ')).toBe(0x1308);
    expect(familyOf('a')).toBeNull();
    expect(new Set(LADDER).size).toBe(LADDER.length);
  });
});

describe('lesson text', () => {
  it('only uses unlocked families and always practises the focus family', () => {
    const state = { ...DEFAULT_LESSON_STATE, unlocked: 6 };
    const allowed = new Set(LADDER.slice(0, 6));
    const focus = LADDER[5];
    for (let seed = 1; seed < 20; seed++) {
      const words = lessonText(state, focus, 20, seeded(seed)).split(' ');
      expect(words).toHaveLength(20);
      for (const w of words) for (const ch of w) expect(allowed.has(familyOf(ch)!)).toBe(true);
      const withFocus = words.filter((w) => [...w].some((ch) => familyOf(ch) === focus)).length;
      expect(withFocus).toBeGreaterThan(8);
    }
  });
});

describe('unlocking', () => {
  it('opens the next family only when both speed and accuracy are good enough', () => {
    const state = { ...DEFAULT_LESSON_STATE, targetCpm: 60 as const };
    expect(finishRound(state, { cpm: 70, accuracy: 97 }).unlockedFamily).toBe(LADDER[START_FAMILIES]);
    expect(finishRound(state, { cpm: 70, accuracy: 90 }).missing).toEqual({ accuracy: true, speed: false });
    expect(finishRound(state, { cpm: 40, accuracy: 99 }).missing).toEqual({ accuracy: false, speed: true });
    expect(finishRound(state, { cpm: 40, accuracy: 99 }).state.rounds).toBe(1);
  });

  it('stops at the last family', () => {
    const state = { ...DEFAULT_LESSON_STATE, unlocked: LADDER.length };
    const out = finishRound(state, { cpm: 200, accuracy: 100 });
    expect(out.unlockedFamily).toBeNull();
    expect(out.missing).toBeNull();
  });

  it('saves and validates progress', () => {
    saveLessonState({ unlocked: 7, targetCpm: 80, rounds: 3 });
    expect(getLessonState()).toEqual({ unlocked: 7, targetCpm: 80, rounds: 3 });
    window.localStorage.setItem('amharic-typing-lessons', JSON.stringify({ unlocked: 999, targetCpm: 7 }));
    expect(getLessonState()).toEqual({ unlocked: LADDER.length, targetCpm: 60, rounds: 0 });
  });
});

describe('focus', () => {
  it('focuses on a family that is clearly behind, else the newest one', () => {
    const state = { ...DEFAULT_LESSON_STATE, unlocked: 5 };
    expect(focusFamily(state, familyStats({}))).toBe(LADDER[4]);
    const weakLetter = String.fromCodePoint(LADDER[1] + 2);
    const stats = familyStats({ [weakLetter]: { attempts: 40, mistakes: 12 } });
    expect(stats.get(LADDER[1])?.accuracy).toBe(70);
    expect(focusFamily(state, stats)).toBe(LADDER[1]);
  });
});
