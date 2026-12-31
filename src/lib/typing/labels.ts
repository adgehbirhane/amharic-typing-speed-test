import type { Difficulty, ExtraMode, Language, TestMode } from './types';

export const MODE_LABELS: Record<TestMode | ExtraMode, string> = {
  time: 'ጊዜ',
  words: 'ቃላት',
  quote: 'ጥቅስ',
  zen: 'ዜን',
  practice: 'የደካማ ፊደላት ልምምድ',
  daily: 'ዕለታዊ ፈተና',
  lesson: 'የፊደል ትምህርት',
  custom: 'የራስዎ ጽሑፍ',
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
