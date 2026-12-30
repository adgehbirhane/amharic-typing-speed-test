import typingTexts from '@/data/typing-texts.json';
import { sameConsonant } from './ethiopic';
import { randomWords, shuffle, wordList, type RandomFn } from './text';
import type { Language } from './types';

const PUNCTUATION = /[።፣፤፥፦፧፨.,;:!?"'()]/g;

/** Every distinct word the app knows for a language: word lists plus passage words. */
export function allWords(language: Language): string[] {
  const words = new Set<string>();
  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    for (const w of wordList(language, difficulty)) words.add(w);
  }
  const collect = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') {
      const v = value as { text?: string };
      if (typeof v.text === 'string') {
        for (const raw of v.text.split(/\s+/)) {
          const word = raw.replace(PUNCTUATION, '');
          if (word.length > 0 && !/\d/.test(word)) words.add(language === 'english' ? word.toLowerCase() : word);
        }
      } else Object.values(value).forEach(collect);
    }
  };
  collect((typingTexts as Record<string, unknown>)[language]);
  return [...words];
}

/**
 * How useful a word is for practising the weak letters: an exact weak letter
 * counts most, another vowel form of the same consonant counts a little.
 */
export function practiceScore(word: string, weak: readonly string[]): number {
  let score = 0;
  for (const char of word) {
    if (weak.includes(char)) score += 3;
    else if (weak.some((w) => sameConsonant(w, char))) score += 1;
  }
  return score;
}

/**
 * A practice text built around the letters someone misses most. Words with
 * those letters come first; ordinary words fill in so it still reads like a
 * normal test. Falls back to random words when there is no data yet.
 */
export function practiceText(
  language: Language,
  weak: readonly string[],
  count = 30,
  random: RandomFn = Math.random,
): string {
  if (weak.length === 0) return randomWords(count, language, 'medium', random).join(' ');
  const scored = allWords(language)
    .map((word) => ({ word, score: practiceScore(language === 'english' ? word.toLowerCase() : word, weak) }))
    .filter((w) => w.score > 0)
    .sort((a, b) => b.score - a.score);
  const focus = shuffle(scored.slice(0, Math.max(12, Math.ceil(count * 0.8))).map((w) => w.word), random);
  const words: string[] = [];
  let i = 0;
  while (words.length < count && focus.length > 0) {
    const next = focus[i % focus.length];
    if (next !== words[words.length - 1]) words.push(next);
    i++;
    // Every fifth word is an ordinary one, for rhythm.
    if (words.length % 5 === 4) words.push(randomWords(1, language, 'easy', random)[0]);
  }
  if (words.length < count) words.push(...randomWords(count - words.length, language, 'easy', random));
  return words.slice(0, count).join(' ');
}
