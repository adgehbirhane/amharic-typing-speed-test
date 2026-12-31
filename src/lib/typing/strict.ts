import type { StopOnError } from '@/lib/options';

export interface StrictRules {
  stopOnError: StopOnError;
  noBackspace: boolean;
}

/**
 * Applies the strict typing options to a new input value.
 * - noBackspace: nothing typed can be taken back.
 * - stopOnError "letter": the typist cannot go past a wrong letter until it is fixed.
 * - stopOnError "word": the typist cannot leave a word (type or pass its space) while it has a mistake.
 * The last letter may still be wrong, since it can be one being built (ስ on the way to ሰ).
 * Returns the value to keep and, when something was held back, where the mistake is.
 */
export function gateInput(target: string, previous: string, next: string, rules: StrictRules): { value: string; mistakeAt: number | null } {
  // Only the letter being built may change; anything shorter is a backspace.
  if (rules.noBackspace && next.length < previous.length) return { value: previous, mistakeAt: null };
  if (rules.stopOnError === 'off' || next.length <= previous.length) return { value: next, mistakeAt: null };

  let m = -1;
  for (let i = 0; i < next.length; i++) {
    if (next[i] !== target[i]) {
      m = i;
      break;
    }
  }
  if (m === -1) return { value: next, mistakeAt: null };

  if (rules.stopOnError === 'letter') {
    return m < next.length - 1 ? { value: next.slice(0, m + 1), mistakeAt: m } : { value: next, mistakeAt: null };
  }

  // Word: find where the typist tried to leave the word, at or after the mistake.
  for (let p = m; p < next.length; p++) {
    if (next[p] === ' ' && target[p] !== ' ') return { value: next.slice(0, p), mistakeAt: m };
    if (target[p] === ' ') {
      // On the word's own space: a space is held back; a wrong letter there stays so it shows.
      const keep = next[p] === ' ' ? p : p + 1;
      return keep < next.length ? { value: next.slice(0, keep), mistakeAt: m } : { value: next, mistakeAt: null };
    }
  }
  return { value: next, mistakeAt: null };
}
