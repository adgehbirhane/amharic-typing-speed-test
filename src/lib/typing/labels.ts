import type { Difficulty, Language, TestMode } from './types';

export const MODE_LABELS: Record<TestMode, string> = {
  time: 'ጊዜ',
  words: 'ቃላት',
  quote: 'ጥቅስ',
  zen: 'ዜን',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'ቀላል',
  medium: 'መካከለኛ',
  hard: 'ከባድ',
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  amharic: 'አማርኛ',
  english: 'English',
};
