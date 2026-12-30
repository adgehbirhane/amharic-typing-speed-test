import { describe, expect, it } from 'vitest';
import { applyBackspace, applyKey, EMPTY_KEYBOARD, keysFor, transliterate, type KeyboardState } from './amharicKeyboard';

function typeKeys(keys: string, start = ''): { value: string; state: KeyboardState } {
  let value = start;
  let state = EMPTY_KEYBOARD;
  for (const key of keys) ({ value, state } = applyKey(value, state, key));
  return { value, state };
}

describe('transliterate', () => {
  it('turns consonant + vowel keys into the right form', () => {
    expect(transliterate('se')).toBe('ሰ');
    expect(transliterate('su')).toBe('ሱ');
    expect(transliterate('si')).toBe('ሲ');
    expect(transliterate('sa')).toBe('ሳ');
    expect(transliterate('sie')).toBe('ሴ');
    expect(transliterate('sE')).toBe('ሴ');
    expect(transliterate('s')).toBe('ስ');
    expect(transliterate('so')).toBe('ሶ');
    expect(transliterate('swa')).toBe('ሷ');
  });

  it('types real words', () => {
    expect(transliterate('selam')).toBe('ሰላም');
    expect(transliterate('amarNa')).toBe('አማርኛ');
    expect(transliterate('ityoPya')).toBe('ኢትዮጵያ');
    expect(transliterate('qWanqWa')).toBe('ቋንቋ');
    expect(transliterate('qwanqwa')).toBe('ቋንቋ');
    expect(transliterate('bet')).toBe('ቤት'.replace('ቤ', 'በ'));
    expect(transliterate('biet')).toBe('ቤት');
    expect(transliterate('shay')).toBe('ሻይ');
    expect(transliterate('Tena')).toBe('ጤና'.replace('ጤ', 'ጠ'));
  });

  it('joins pairs but lets an apostrophe keep letters apart', () => {
    expect(transliterate('sh')).toBe('ሽ');
    expect(transliterate("s'h")).toBe('ስህ');
  });

  it('types Ethiopic punctuation', () => {
    expect(transliterate('new::')).toBe('ነው።');
    expect(transliterate(',')).toBe('፣');
    expect(transliterate(':')).toBe('፡');
  });
});

describe('applyKey', () => {
  it('builds each letter key by key, the way an input method does', () => {
    expect(typeKeys('s').value).toBe('ስ');
    expect(typeKeys('se').value).toBe('ሰ');
    expect(typeKeys('sel').value).toBe('ሰል');
    expect(typeKeys('selam').value).toBe('ሰላም');
  });

  it('keeps earlier text and starts a new word after a space', () => {
    expect(typeKeys('selam new', 'ዛሬ ').value).toBe('ዛሬ ሰላም ነው');
  });

  it('starts fresh when the box was cleared', () => {
    const { state } = typeKeys('se');
    expect(applyKey('', state, 'l').value).toBe('ል');
  });

  it('backspace removes one key inside a word', () => {
    const typed = typeKeys('sa');
    const back = applyBackspace(typed.value, typed.state);
    expect(back?.value).toBe('ስ');
    const again = applyBackspace(back!.value, back!.state);
    expect(again?.value).toBe('');
    expect(applyBackspace('ሰላም ', EMPTY_KEYBOARD)).toBeNull();
  });
});

describe('keysFor', () => {
  it('gives the keys for a letter', () => {
    expect(keysFor('ሳ')).toBe('sa');
    expect(keysFor('ስ')).toBe('s');
    expect(keysFor('ሸ')).toBe('she');
    expect(keysFor('ጠ')).toBe('Te');
    expect(keysFor('አ')).toBe('a');
    expect(keysFor('እ')).toBe('e');
    expect(keysFor('ቋ')).toBe('qwa');
    expect(keysFor('ሷ')).toBe('swa');
    expect(keysFor('።')).toBe('::');
    expect(keysFor('x')).toBeNull();
  });

  it('round-trips every letter the guide knows', () => {
    for (let cp = 0x1200; cp <= 0x1357; cp++) {
      const ch = String.fromCodePoint(cp);
      const keys = keysFor(ch);
      if (keys) expect(transliterate(keys), `${ch} ${keys}`).toBe(ch);
    }
  });
});
