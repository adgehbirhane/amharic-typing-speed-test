import { describe, expect, it } from 'vitest';
import { gateInput } from './strict';

const off = { stopOnError: 'off' as const, noBackspace: false };

describe('strict typing rules', () => {
  it('changes nothing when every option is off', () => {
    expect(gateInput('abc def', 'ab', 'abx', off).value).toBe('abx');
    expect(gateInput('abc def', 'abx', 'ab', off).value).toBe('ab');
  });

  it('blocks backspace when it is turned off', () => {
    const rules = { ...off, noBackspace: true };
    expect(gateInput('abc', 'abx', 'ab', rules).value).toBe('abx');
    expect(gateInput('abc', 'ab', 'abc', rules).value).toBe('abc');
    // A letter being built may still change in place.
    expect(gateInput('ሰላም', 'ስ', 'ሰ', rules).value).toBe('ሰ');
  });

  it('stops at a wrong letter until it is fixed', () => {
    const rules = { ...off, stopOnError: 'letter' as const };
    expect(gateInput('abc', 'a', 'ax', rules)).toEqual({ value: 'ax', mistakeAt: null });
    expect(gateInput('abc', 'ax', 'axc', rules)).toEqual({ value: 'ax', mistakeAt: 1 });
    expect(gateInput('abc', 'ab', 'abc', rules).value).toBe('abc');
    // Amharic: a consonant on its way to the right letter is not held.
    expect(gateInput('ሰላም', '', 'ስ', rules).value).toBe('ስ');
  });

  it('stops at the end of a word with a mistake', () => {
    const rules = { ...off, stopOnError: 'word' as const };
    expect(gateInput('abc def', 'ax', 'axc', rules).value).toBe('axc');
    expect(gateInput('abc def', 'axc', 'axc ', rules)).toEqual({ value: 'axc', mistakeAt: 1 });
    expect(gateInput('abc def', 'ax', 'ax ', rules)).toEqual({ value: 'ax', mistakeAt: 1 });
    expect(gateInput('abc def', 'abc', 'abc ', rules).value).toBe('abc ');
    expect(gateInput('abc def', 'abc', 'abcx', rules).value).toBe('abcx');
    expect(gateInput('abc def', 'abcx', 'abcxd', rules)).toEqual({ value: 'abcx', mistakeAt: 3 });
  });
});
