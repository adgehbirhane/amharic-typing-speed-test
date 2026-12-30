import { describe, expect, it } from 'vitest';
import { drillText, missedWords, reviewWords } from './review';

describe('mistake review', () => {
  it('marks each letter as right, fixed, still wrong or not typed', () => {
    const words = reviewWords('ሰላም ነው። እንዴት', 'ሰላም ነዉ። እን', new Set([1]));
    expect(words).toHaveLength(3);
    expect(words[0].letters.map((l) => l.state)).toEqual(['right', 'fixed', 'right']);
    expect(words[1].letters.map((l) => l.state)).toEqual(['right', 'wrong', 'right']);
    expect(words[2].letters.map((l) => l.state)).toEqual(['right', 'right', 'missed', 'missed']);
    expect(words.map((w) => w.errors)).toEqual([1, 1, 0]);
  });

  it('practises the missed words without their sentence marks, worst first', () => {
    const words = reviewWords('ሰላም ነው። ሰላም', 'ሰሰም ነዉ። ሰላም', new Set([1, 5]));
    expect(missedWords(words)).toEqual(['ሰላም', 'ነው']);
  });

  it('builds a drill with each word three times and no word twice in a row', () => {
    const text = drillText(['ሰላም', 'ነው', 'ቤት'], () => 0.1);
    const list = text.split(' ');
    expect(list).toHaveLength(9);
    for (let i = 1; i < list.length; i++) expect(list[i]).not.toBe(list[i - 1]);
    expect(drillText([])).toBe('');
  });
});
