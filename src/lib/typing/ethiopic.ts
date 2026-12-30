/**
 * Helpers for the Ethiopic (Ge'ez) script.
 *
 * Every Ethiopic syllable (fidel) is one Unicode code point in the BMP, so
 * plain string indexing is safe: one index is one fidel.
 *
 * Syllables are laid out in rows of 8, one row per consonant
 * (e.g. ለ ሉ ሊ ላ ሌ ል ሎ ሏ). Transliteration keyboards (Keyman, the Windows and
 * macOS Amharic input methods, Google Input Tools) first produce the bare
 * consonant (the sixth form, e.g. ል for "l") and then replace it with the
 * vowelled form once the vowel key is pressed. While that happens the last
 * typed fidel is "in progress", not a mistake.
 */

const SYLLABLES_START = 0x1200;
const SYLLABLES_END = 0x135a;

export function isEthiopicSyllable(char: string | undefined): boolean {
  if (!char) return false;
  const cp = char.codePointAt(0) ?? 0;
  return cp >= SYLLABLES_START && cp <= SYLLABLES_END;
}

function consonantRow(char: string): number {
  return Math.floor(((char.codePointAt(0) ?? 0) - SYLLABLES_START) / 8);
}

/** True when both characters are Ethiopic syllables built on the same consonant. */
export function sameConsonant(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  return isEthiopicSyllable(a) && isEthiopicSyllable(b) && consonantRow(a) === consonantRow(b);
}

/**
 * True when `typed` could still become `expected` with more keystrokes on the
 * same character, i.e. it is the expected character or an in-progress fidel of
 * the same consonant.
 */
export function couldBecome(expected: string | undefined, typed: string | undefined): boolean {
  if (expected === undefined || typed === undefined) return false;
  return expected === typed || sameConsonant(expected, typed);
}

/**
 * True when `typed` is a prefix of `word`, allowing the last typed character to
 * be an in-progress fidel (see the note at the top of this file).
 */
export function isLoosePrefix(word: string, typed: string): boolean {
  if (typed.length === 0) return true;
  if (typed.length > word.length) return false;
  const head = typed.length - 1;
  return word.startsWith(typed.slice(0, head)) && couldBecome(word[head], typed[head]);
}
