import typingTexts from '@/data/typing-texts.json';
import wordBank from '@/data/word-bank.json';
import type { Difficulty, Language, TestMode } from './types';

interface Passage {
  id: string;
  text: string;
}

type ByDifficulty<T> = Record<Difficulty, T[]>;

interface LanguageTexts {
  time: ByDifficulty<Passage>;
  words: ByDifficulty<Passage>;
  quote: ByDifficulty<Passage>;
  zen: Passage[];
}

const TEXTS = typingTexts as unknown as Record<Language, LanguageTexts>;
const WORDS = wordBank as Record<Language, ByDifficulty<string>>;

export type RandomFn = () => number;

function pick<T>(items: readonly T[], random: RandomFn = Math.random): T {
  return items[Math.floor(random() * items.length) % items.length];
}

/** Collapse runs of whitespace so one space always separates words. */
export function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function shuffle<T>(items: readonly T[], random: RandomFn = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** The word list for a language and difficulty. */
export function wordList(language: Language, difficulty: Difficulty): readonly string[] {
  return WORDS[language][difficulty];
}

/**
 * Random words with no word repeated back to back. Easier words are mixed in
 * at higher difficulties so a test is never only long words.
 */
export function randomWords(
  count: number,
  language: Language,
  difficulty: Difficulty,
  random: RandomFn = Math.random,
): string[] {
  const pool =
    difficulty === 'easy'
      ? WORDS[language].easy
      : difficulty === 'medium'
        ? [...WORDS[language].medium, ...WORDS[language].easy]
        : [...WORDS[language].hard, ...WORDS[language].medium];
  const words: string[] = [];
  let bag: string[] = [];
  while (words.length < count) {
    if (bag.length === 0) bag = shuffle(pool, random);
    const next = bag.pop() as string;
    if (next === words[words.length - 1] && pool.length > 1) continue;
    words.push(next);
  }
  return words;
}

function passageFor(
  mode: Exclude<TestMode, 'words'>,
  language: Language,
  difficulty: Difficulty,
  random: RandomFn,
  avoid?: string,
): string {
  const set = TEXTS[language];
  const items = mode === 'zen' ? set.zen : set[mode][difficulty];
  const candidates = items.length > 1 ? items.filter((p) => normalizeText(p.text) !== avoid) : items;
  return normalizeText(pick(candidates, random).text);
}

/** Text for a new test. */
export function generateText(
  mode: TestMode,
  language: Language,
  difficulty: Difficulty,
  wordCount: number,
  random: RandomFn = Math.random,
): string {
  if (mode === 'words') return randomWords(wordCount, language, difficulty, random).join(' ');
  return passageFor(mode, language, difficulty, random);
}

/**
 * More text to append in time mode so the typist never runs out before the
 * timer does. Picks a different passage from the one typed last.
 */
export function continuationText(
  language: Language,
  difficulty: Difficulty,
  lastPassage: string,
  random: RandomFn = Math.random,
): string {
  return passageFor('time', language, difficulty, random, lastPassage);
}

/** A passage for the car race: one medium-length text. */
export function racePassage(language: Language, difficulty: Difficulty, random: RandomFn = Math.random): string {
  return passageFor('time', language, difficulty, random);
}
