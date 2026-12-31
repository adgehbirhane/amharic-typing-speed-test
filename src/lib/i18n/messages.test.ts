import { describe, expect, it } from 'vitest';
import { am, en, translate } from './messages';

describe('interface text', () => {
  it('has every Amharic key in English, none left empty', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(am).sort());
    for (const [key, text] of Object.entries(en)) expect(text.trim(), key).not.toBe('');
  });

  it('keeps the same {placeholders} in both languages', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(am) as (keyof typeof am)[]) expect(holes(en[key]), key).toEqual(holes(am[key]));
  });

  it('fills in values', () => {
    expect(translate('en', 'results.newBest', { from: 40, to: 52 })).toBe('New personal best! From 40 to 52 WPM');
    expect(translate('am', 'config.words', { n: 25 })).toBe('25 ቃላት');
  });
});
