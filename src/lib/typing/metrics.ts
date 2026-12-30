import { couldBecome } from './ethiopic';
import type { Language, SpeedSample, TypingResult } from './types';

/**
 * How results are calculated (also explained on the About page).
 *
 * Monkeytype, typing.com and 10fastfingers define WPM for English as
 * "characters in correctly typed words, including spaces, divided by 5, per
 * minute": five Latin characters stand for one average word. That constant
 * does not carry over to Amharic: one fidel is a whole syllable that usually
 * takes two keystrokes, and an average Amharic word is three to four fidel.
 * So for Amharic we count real words instead:
 *
 * - English WPM = (characters of correct words + their spaces) / 5 / minutes
 * - Amharic WPM = correctly typed words / minutes
 * - Raw WPM uses everything typed, correct or not (Amharic converts typed
 *   characters to words with the passage's own average word length).
 * - CPM = correct characters (fidel for Amharic) per minute.
 * - Accuracy = correct characters / (correct characters + mistakes). A mistake
 *   is a character that was wrong when the typist moved past it, even if they
 *   went back and fixed it later, so fixing errors does not hide them.
 * - Consistency maps the coefficient of variation of per-second raw speed to
 *   0-100 %, the same way Monkeytype does.
 */

export const ENGLISH_CHARS_PER_WORD = 5;
/** Never divide by less than one second, so a two-key test cannot show 600 WPM. */
const MIN_ELAPSED_MS = 1000;

export type CharStatus = 'correct' | 'incorrect' | 'pending' | 'untyped';

/**
 * Status of every character of the target, for rendering. The last typed
 * character is "pending" (not red) while it can still become the expected
 * fidel, which happens mid-syllable with Amharic input methods.
 */
export function charStatuses(target: string, input: string): CharStatus[] {
  const statuses: CharStatus[] = new Array(target.length);
  for (let i = 0; i < target.length; i++) {
    if (i >= input.length) {
      statuses[i] = 'untyped';
    } else if (input[i] === target[i]) {
      statuses[i] = 'correct';
    } else if (i === input.length - 1 && couldBecome(target[i], input[i])) {
      statuses[i] = 'pending';
    } else {
      statuses[i] = 'incorrect';
    }
  }
  return statuses;
}

export interface WordSpan {
  start: number;
  end: number;
}

/** Start and end index of every word in the text (words are space separated). */
export function wordSpans(text: string): WordSpan[] {
  const spans: WordSpan[] = [];
  const re = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    spans.push({ start: match.index, end: match.index + match[0].length });
  }
  return spans;
}

export interface Progress {
  correctChars: number;
  incorrectChars: number;
  /** Words typed completely and correctly. */
  correctWords: number;
  /** Characters of correct words plus the spaces typed after them. */
  correctWordChars: number;
  /** Words the typist has reached the end of, correct or not. */
  typedWords: number;
}

export function measureProgress(target: string, input: string): Progress {
  let correctChars = 0;
  let incorrectChars = 0;
  const typed = Math.min(input.length, target.length);
  for (let i = 0; i < typed; i++) {
    if (input[i] === target[i]) correctChars++;
    else incorrectChars++;
  }

  let correctWords = 0;
  let correctWordChars = 0;
  let typedWords = 0;
  for (const { start, end } of wordSpans(target)) {
    if (input.length < end) break;
    typedWords++;
    if (input.slice(start, end) === target.slice(start, end)) {
      correctWords++;
      correctWordChars += end - start;
      if (input[end] === ' ' && target[end] === ' ') correctWordChars++;
    }
  }

  return { correctChars, incorrectChars, correctWords, correctWordChars, typedWords };
}

/** Average characters per word of a text, spaces included. */
export function averageWordLength(text: string): number {
  const words = wordSpans(text).length;
  if (words === 0) return ENGLISH_CHARS_PER_WORD;
  return Math.max(1, text.length / words);
}

function minutes(elapsedMs: number): number {
  return Math.max(elapsedMs, MIN_ELAPSED_MS) / 60000;
}

export function netWpm(progress: Progress, language: Language, elapsedMs: number): number {
  const units =
    language === 'english'
      ? progress.correctWordChars / ENGLISH_CHARS_PER_WORD
      : progress.correctWords;
  return units / minutes(elapsedMs);
}

export function rawWpm(
  typedChars: number,
  language: Language,
  elapsedMs: number,
  avgWordLength: number,
): number {
  const perWord = language === 'english' ? ENGLISH_CHARS_PER_WORD : avgWordLength;
  return typedChars / perWord / minutes(elapsedMs);
}

/** Monkeytype's mapping of a coefficient of variation onto 0-100. */
export function consistencyFromSamples(values: number[]): number {
  if (values.length < 2) return values.length === 1 && values[0] > 0 ? 100 : 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  const cov = Math.sqrt(variance) / mean;
  const score = 100 * (1 - Math.tanh(cov + cov ** 3 / 3 + cov ** 5 / 5));
  return Math.max(0, Math.min(100, score));
}

export function accuracy(correctChars: number, mistakes: number): number {
  const attempts = correctChars + mistakes;
  if (attempts === 0) return 0;
  return (correctChars / attempts) * 100;
}

/**
 * Positions in [from, input.length - 1) that are wrong. The typist has moved
 * past them, so they are committed mistakes. The last character is skipped:
 * it may be an in-progress fidel.
 */
export function committedMistakes(target: string, input: string, from: number): number[] {
  const found: number[] = [];
  const to = Math.min(input.length - 1, target.length);
  for (let i = Math.max(0, from); i < to; i++) {
    if (input[i] !== target[i]) found.push(i);
  }
  return found;
}

export interface ResultInput {
  target: string;
  input: string;
  language: Language;
  elapsedMs: number;
  /** Positions committed as mistakes during the test. */
  mistakePositions: ReadonlySet<number>;
  samples: SpeedSample[];
}

export function buildResult({
  target,
  input,
  language,
  elapsedMs,
  mistakePositions,
  samples,
}: ResultInput): TypingResult {
  const progress = measureProgress(target, input);
  // The last character counts too once the test is over.
  const allMistakes = new Set(mistakePositions);
  for (let i = 0; i < Math.min(input.length, target.length); i++) {
    if (input[i] !== target[i]) allMistakes.add(i);
  }
  const typedChars = Math.min(input.length, target.length);
  const avgLen = averageWordLength(target);

  return {
    wpm: netWpm(progress, language, elapsedMs),
    rawWpm: rawWpm(typedChars, language, elapsedMs, avgLen),
    cpm: progress.correctChars / minutes(elapsedMs),
    accuracy: accuracy(progress.correctChars, allMistakes.size),
    consistency: consistencyFromSamples(samples.map((s) => s.raw)),
    correctChars: progress.correctChars,
    incorrectChars: progress.incorrectChars,
    correctWords: progress.correctWords,
    mistakes: allMistakes.size,
    elapsedMs,
    samples,
  };
}

/**
 * Correct characters per minute above which a result cannot come from a person typing:
 * 1250 is 250 English WPM, and an Amharic fidel takes about two keystrokes. Text that
 * arrives this fast came from autocomplete, dictation or a script, so it is not saved.
 */
export const MAX_HUMAN_CPM = 1250;

/** No saved score can be above this: results saved before the speed check existed are dropped on read. */
export const MAX_HUMAN_WPM = 250;

export function isHumanResult(result: Pick<TypingResult, 'cpm'>): boolean {
  return result.cpm <= MAX_HUMAN_CPM;
}

export function performanceLevel(wpm: number, acc: number): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
  if (wpm >= 60 && acc >= 95) return 'expert';
  if (wpm >= 40 && acc >= 90) return 'advanced';
  if (wpm >= 20 && acc >= 80) return 'intermediate';
  return 'beginner';
}
