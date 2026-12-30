import { describe, expect, it } from 'vitest';
import { continuationText, generateText, normalizeText, randomWords, wordList } from './text';
import typingTexts from '@/data/typing-texts.json';
import wordBank from '@/data/word-bank.json';

function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('text generation', () => {
  it('normalises whitespace', () => {
    expect(normalizeText('  ሰላም   ነው \n ዛሬ ')).toBe('ሰላም ነው ዛሬ');
  });

  it('builds a words test with exactly the requested number of words', () => {
    for (const count of [10, 25, 50, 100]) {
      const text = generateText('words', 'amharic', 'medium', count, seeded(count));
      expect(text.split(' ')).toHaveLength(count);
    }
  });

  it('never repeats a word back to back', () => {
    const words = randomWords(300, 'amharic', 'easy', seeded(7));
    for (let i = 1; i < words.length; i++) expect(words[i]).not.toBe(words[i - 1]);
  });

  it('returns passages for every mode, language and difficulty', () => {
    for (const language of ['amharic', 'english'] as const) {
      for (const mode of ['time', 'quote', 'zen'] as const) {
        for (const difficulty of ['easy', 'medium', 'hard'] as const) {
          const text = generateText(mode, language, difficulty, 25, seeded(3));
          expect(text.length).toBeGreaterThan(5);
          expect(text).toBe(normalizeText(text));
        }
      }
    }
  });

  it('continues time mode with a different passage when there is one', () => {
    const first = generateText('time', 'amharic', 'easy', 0, seeded(5));
    for (let seed = 1; seed < 20; seed++) {
      expect(continuationText('amharic', 'easy', first, seeded(seed))).not.toBe(first);
    }
  });
});

describe('content', () => {
  it('word lists contain single words with no duplicates', () => {
    for (const language of ['amharic', 'english'] as const) {
      for (const difficulty of ['easy', 'medium', 'hard'] as const) {
        const list = wordList(language, difficulty);
        expect(list.length).toBeGreaterThan(20);
        expect(new Set(list).size).toBe(list.length);
        for (const word of list) expect(word).toMatch(/^\S+$/);
      }
    }
    expect(Object.keys(wordBank)).toEqual(['amharic', 'english']);
  });

  it('passages have no known typos', () => {
    const all = JSON.stringify(typingTexts);
    expect(all).not.toContain('ቆንሮ');
  });
});

describe('punctuation and numbers', () => {
  it('adds Amharic sentence marks and ends with one', async () => {
    const { withExtras } = await import('./text');
    const words = Array.from({ length: 40 }, () => 'ሰላም');
    const out = withExtras(words, 'amharic', { punctuation: true }, () => 0.05);
    expect(out.at(-1)).toMatch(/[።?]$/);
    expect(out.join(' ')).not.toMatch(/[.,]/);
    expect(out.some((w) => w.endsWith('፣') || w.endsWith('።'))).toBe(true);
  });

  it('capitalises English sentences and mixes in numbers', async () => {
    const { withExtras } = await import('./text');
    const words = Array.from({ length: 30 }, () => 'cat');
    const out = withExtras(words, 'english', { punctuation: true, numbers: true }, () => 0.05);
    expect(out[0].startsWith('C') || /^\d/.test(out[0])).toBe(true);
    expect(out.some((w) => /^\d+[.,?]?$/.test(w))).toBe(true);
  });

  it('leaves words alone when both are off', async () => {
    const { withExtras } = await import('./text');
    expect(withExtras(['a', 'b'], 'english', {})).toEqual(['a', 'b']);
  });
});
