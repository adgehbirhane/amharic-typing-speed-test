import { wordList } from '@/lib/typing/text';
import type { Difficulty, Language } from '@/lib/typing/types';

const ORDER: Difficulty[] = ['easy', 'medium', 'hard'];

/**
 * Words for a game level. Each difficulty starts from its own list and mixes
 * in the next harder list as levels go up, so longer words arrive gradually.
 */
export function gameWordPool(language: Language, difficulty: Difficulty, level: number): readonly string[] {
  const start = ORDER.indexOf(difficulty);
  const step = Math.min(ORDER.length - 1, start + Math.floor((level - 1) / 3));
  const current = wordList(language, ORDER[step]);
  if (level <= 1 || step === ORDER.length - 1 && step === start) return current;
  const previous = wordList(language, ORDER[Math.max(0, step - 1)]);
  return step === start ? current : [...current, ...previous];
}

/** Speed multiplier for a difficulty: harder settings move faster from the start. */
export const DIFFICULTY_SPEED: Record<Difficulty, number> = {
  easy: 0.75,
  medium: 1,
  hard: 1.3,
};
