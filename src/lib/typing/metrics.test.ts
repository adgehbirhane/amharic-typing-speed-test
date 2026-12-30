import { describe, expect, it } from 'vitest';
import {
  accuracy,
  averageWordLength,
  buildResult,
  charStatuses,
  committedMistakes,
  consistencyFromSamples,
  measureProgress,
  netWpm,
  performanceLevel,
  rawWpm,
  wordSpans,
} from './metrics';

describe('charStatuses', () => {
  it('marks correct, incorrect and untyped characters', () => {
    expect(charStatuses('abc', 'axc'.slice(0, 2))).toEqual(['correct', 'incorrect', 'untyped']);
  });

  it('shows an in-progress Amharic syllable as pending, not wrong', () => {
    // "ሰላም": the typist has typed ሰ and is half way through ላ (ል so far).
    expect(charStatuses('ሰላም', 'ሰል')).toEqual(['correct', 'pending', 'untyped']);
  });

  it('marks a wrong syllable that has been passed as incorrect', () => {
    expect(charStatuses('ሰላም', 'ሰልም')).toEqual(['correct', 'incorrect', 'correct']);
  });
});

describe('wordSpans and measureProgress', () => {
  it('finds word boundaries', () => {
    expect(wordSpans('ሰላም ነው።')).toEqual([
      { start: 0, end: 3 },
      { start: 4, end: 7 },
    ]);
  });

  it('counts correct words only when complete and exact', () => {
    const target = 'ሰላም ነው ዛሬ';
    expect(measureProgress(target, 'ሰላም').correctWords).toBe(1);
    expect(measureProgress(target, 'ሰላ').correctWords).toBe(0);
    expect(measureProgress(target, 'ሰላም ነው ').correctWords).toBe(2);
    const withError = measureProgress(target, 'ሰላም ነዉ ');
    expect(withError.correctWords).toBe(1);
    expect(withError.typedWords).toBe(2);
    expect(withError.incorrectChars).toBe(1);
  });

  it('includes the space after a correct word in correct word characters', () => {
    expect(measureProgress('the cat', 'the ').correctWordChars).toBe(4);
    expect(measureProgress('the cat', 'the').correctWordChars).toBe(3);
  });
});

describe('speed', () => {
  it('uses chars / 5 per minute for English, like Monkeytype', () => {
    // 10 correct words of 4 letters + 10 spaces = 50 chars = 10 "words" in 60 s.
    const target = Array(10).fill('word').join(' ') + ' end';
    const input = Array(10).fill('word').join(' ') + ' ';
    const progress = measureProgress(target, input);
    expect(progress.correctWordChars).toBe(50);
    expect(netWpm(progress, 'english', 60000)).toBeCloseTo(10);
  });

  it('counts real words per minute for Amharic', () => {
    const target = 'ሰላም ነው ዛሬ ቆንጆ ቀን ነው';
    const progress = measureProgress(target, 'ሰላም ነው ዛሬ ');
    expect(netWpm(progress, 'amharic', 30000)).toBeCloseTo(6); // 3 words in half a minute
  });

  it('never divides by less than one second', () => {
    const progress = measureProgress('ab', 'ab');
    expect(netWpm(progress, 'english', 10)).toBeCloseTo(netWpm(progress, 'english', 1000));
  });

  it('converts raw characters with the passage word length for Amharic', () => {
    expect(rawWpm(50, 'english', 60000, 99)).toBeCloseTo(10);
    expect(rawWpm(40, 'amharic', 60000, 4)).toBeCloseTo(10);
    expect(averageWordLength('ሰላም ነው')).toBeCloseTo(3); // 6 characters, 2 words
  });
});

describe('accuracy', () => {
  it('counts corrected mistakes', () => {
    expect(accuracy(100, 0)).toBe(100);
    expect(accuracy(95, 5)).toBe(95);
    expect(accuracy(0, 0)).toBe(0);
  });

  it('commits a mistake only once the typist has moved past it', () => {
    expect(committedMistakes('ሰላም', 'ሰል', 0)).toEqual([]);
    expect(committedMistakes('ሰላም', 'ሰልም', 0)).toEqual([1]);
    expect(committedMistakes('ሰላም', 'ሰልም', 2)).toEqual([]);
  });
});

describe('consistency', () => {
  it('is 100 for perfectly even speed and lower for uneven speed', () => {
    expect(consistencyFromSamples([50, 50, 50])).toBe(100);
    const uneven = consistencyFromSamples([10, 90, 10, 90]);
    expect(uneven).toBeLessThan(50);
    expect(consistencyFromSamples([])).toBe(0);
    expect(consistencyFromSamples([0, 0])).toBe(0);
  });
});

describe('buildResult', () => {
  it('combines speed, accuracy and corrected mistakes', () => {
    const result = buildResult({
      target: 'ሰላም ነው',
      input: 'ሰላም ነው',
      language: 'amharic',
      elapsedMs: 6000,
      mistakePositions: new Set([1]),
      samples: [],
    });
    expect(result.correctWords).toBe(2);
    expect(result.wpm).toBeCloseTo(20);
    expect(result.incorrectChars).toBe(0);
    expect(result.mistakes).toBe(1);
    // 6 correct characters (5 fidel + space), 1 corrected mistake.
    expect(result.accuracy).toBeCloseTo((6 / 7) * 100);
  });

  it('counts mistakes left at the end, including the last character', () => {
    const result = buildResult({
      target: 'abc',
      input: 'abd',
      language: 'english',
      elapsedMs: 60000,
      mistakePositions: new Set(),
      samples: [],
    });
    expect(result.mistakes).toBe(1);
    expect(result.incorrectChars).toBe(1);
  });
});

describe('performanceLevel', () => {
  it('needs both speed and accuracy', () => {
    expect(performanceLevel(70, 96)).toBe('expert');
    expect(performanceLevel(70, 85)).toBe('intermediate');
    expect(performanceLevel(10, 100)).toBe('beginner');
  });
});

describe('isHumanResult', () => {
  it('accepts fast human speeds and rejects bulk text', async () => {
    const { isHumanResult, MAX_HUMAN_CPM } = await import('./metrics');
    expect(isHumanResult({ cpm: 600 })).toBe(true);
    expect(isHumanResult({ cpm: MAX_HUMAN_CPM })).toBe(true);
    expect(isHumanResult({ cpm: MAX_HUMAN_CPM + 1 })).toBe(false);
  });
});
