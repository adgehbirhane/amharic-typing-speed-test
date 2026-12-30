import React from 'react';
import { keysFor } from '@/lib/input/amharicKeyboard';

/** Splits keys like "sie" or "shwa" into what is pressed: ["s", "ie"], ["sh", "wa"]. */
export function splitKeys(keys: string): string[] {
  const match = keys.match(/^(\^?[a-zA-Z`]h?|\^?[a-zA-Z`]y?)(.*)$/);
  if (!match) return [keys];
  let [, consonant, vowel] = match;
  // Pairs only count as one key when they are real pairs (sh, ch, zh, ny).
  if (consonant.length === 2 && !['sh', 'ch', 'zh', 'ny'].includes(consonant) && !consonant.startsWith('^')) {
    vowel = consonant[1] + vowel;
    consonant = consonant[0];
  }
  return vowel ? [consonant, vowel] : [consonant];
}

/** Shows the keys for the next letter, e.g. ሳ = s + a. */
export function KeyHint({ char }: { char: string | undefined }) {
  if (!char) return null;
  if (char === ' ') {
    return (
      <span className="inline-flex items-center gap-2">
        <kbd className="kbd">Space</kbd>
      </span>
    );
  }
  const keys = keysFor(char);
  if (!keys) return null;
  const parts = /^[aeiouAEI]/.test(keys) || keys.startsWith(':') || [',', ';'].includes(keys) ? [keys] : splitKeys(keys);
  return (
    <span className="inline-flex items-center gap-2" aria-label={`${char}: ${parts.join(' then ')}`}>
      <span className="text-lg text-main">{char}</span>
      <span className="text-sub">=</span>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-sub">+</span>}
          <kbd className="kbd">{p}</kbd>
        </React.Fragment>
      ))}
    </span>
  );
}
