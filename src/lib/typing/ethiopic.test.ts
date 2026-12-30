import { describe, expect, it } from 'vitest';
import { couldBecome, isEthiopicSyllable, isLoosePrefix, sameConsonant } from './ethiopic';

describe('ethiopic helpers', () => {
  it('recognises Ethiopic syllables', () => {
    expect(isEthiopicSyllable('ሰ')).toBe(true);
    expect(isEthiopicSyllable('ፐ')).toBe(true);
    expect(isEthiopicSyllable('a')).toBe(false);
    expect(isEthiopicSyllable('።')).toBe(false);
    expect(isEthiopicSyllable(undefined)).toBe(false);
  });

  it('groups syllables of the same consonant', () => {
    expect(sameConsonant('ል', 'ሉ')).toBe(true);
    expect(sameConsonant('ል', 'ሏ')).toBe(true);
    expect(sameConsonant('ስ', 'ሰ')).toBe(true);
    expect(sameConsonant('ስ', 'ሸ')).toBe(false);
    expect(sameConsonant('a', 'a')).toBe(false);
  });

  it('treats an in-progress fidel as able to become the target', () => {
    expect(couldBecome('ሰ', 'ስ')).toBe(true);
    expect(couldBecome('ሰ', 'ሰ')).toBe(true);
    expect(couldBecome('ሰ', 'በ')).toBe(false);
    expect(couldBecome('a', 'b')).toBe(false);
  });

  it('matches loose prefixes', () => {
    expect(isLoosePrefix('ሰላም', '')).toBe(true);
    expect(isLoosePrefix('ሰላም', 'ስ')).toBe(true);
    expect(isLoosePrefix('ሰላም', 'ሰል')).toBe(true);
    expect(isLoosePrefix('ሰላም', 'ሰላም')).toBe(true);
    expect(isLoosePrefix('ሰላም', 'ስላ')).toBe(false);
    expect(isLoosePrefix('ሰላም', 'ሰላምታ')).toBe(false);
    expect(isLoosePrefix('cat', 'ca')).toBe(true);
    expect(isLoosePrefix('cat', 'cb')).toBe(false);
  });
});
