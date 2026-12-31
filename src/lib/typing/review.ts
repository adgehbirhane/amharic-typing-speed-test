import { shuffle, type RandomFn } from './text';
import { wordSpans } from './metrics';

export interface ReviewLetter {
  char: string;
  /** right: typed right first time; fixed: wrong at first, then corrected; wrong: still wrong at the end; missed: never typed. */
  state: 'right' | 'fixed' | 'wrong' | 'missed';
}

export interface ReviewWord {
  word: string;
  /** What was typed for it at the end. */
  typed: string;
  letters: ReviewLetter[];
  /** Letters that were wrong at some point. */
  errors: number;
}

/** Strips sentence marks, so "ሰላም።" is practised as "ሰላም". */
function bare(word: string): string {
  return word.replace(/[።፣፤፡፥፦,.;:!?"“”'()]/g, '');
}

/**
 * Every word of the test with its letters marked, for the review after a test.
 * A word counts as missed when any letter was wrong at any point, even if fixed later.
 */
export function reviewWords(text: string, input: string, mistakes: ReadonlySet<number>): ReviewWord[] {
  const typedUpTo = input.length;
  return wordSpans(text)
    .filter((span) => span.start < typedUpTo)
    .map((span) => {
      const letters: ReviewLetter[] = [];
      let errors = 0;
      for (let i = span.start; i < span.end; i++) {
        const typedChar = input[i];
        let state: ReviewLetter['state'];
        if (typedChar === undefined) state = 'missed';
        else if (typedChar !== text[i]) state = 'wrong';
        else if (mistakes.has(i)) state = 'fixed';
        else state = 'right';
        if (state === 'wrong' || state === 'fixed') errors++;
        letters.push({ char: text[i], state });
      }
      return { word: text.slice(span.start, span.end), typed: input.slice(span.start, span.end), letters, errors };
    });
}

/** The words worth practising again: those with mistakes, most mistakes first, each once. */
export function missedWords(words: ReviewWord[]): string[] {
  const seen = new Map<string, number>();
  for (const w of words) {
    if (w.errors === 0) continue;
    const key = bare(w.word);
    if (key) seen.set(key, Math.max(seen.get(key) ?? 0, w.errors));
  }
  return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([w]) => w);
}

/** A drill from the missed words: each one three times, shuffled, never the same word twice in a row. */
export function drillText(words: string[], random: RandomFn = Math.random, repeat = 3): string {
  if (words.length === 0) return '';
  let list = shuffle(words.flatMap((w) => Array(repeat).fill(w) as string[]), random);
  for (let i = 1; i < list.length; i++) {
    if (list[i] === list[i - 1]) {
      const j = list.findIndex((w, k) => k > i && w !== list[i] && list[k - 1] !== w && list[k + 1] !== list[i]);
      if (j > 0) [list[i], list[j]] = [list[j], list[i]];
    }
  }
  list = list.slice(0, 60);
  return list.join(' ');
}
