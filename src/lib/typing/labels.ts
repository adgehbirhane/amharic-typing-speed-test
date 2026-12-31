import { getOptions } from '@/lib/options';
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

const MODE_LABELS_EN: Record<TestMode | ExtraMode, string> = {
  time: 'time',
  words: 'words',
  quote: 'quote',
  zen: 'zen',
  practice: 'weak letter practice',
  daily: 'daily challenge',
  lesson: 'letter lesson',
  custom: 'custom',
};

const DIFFICULTY_LABELS_EN: Record<Difficulty, string> = { easy: 'easy', medium: 'medium', hard: 'hard' };

type UiLocale = 'am' | 'en';

export function modeLabel(locale: UiLocale, mode: TestMode | ExtraMode): string {
  return (locale === 'en' ? MODE_LABELS_EN : MODE_LABELS)[mode];
}

export function difficultyLabel(locale: UiLocale, difficulty: Difficulty): string {
  return (locale === 'en' ? DIFFICULTY_LABELS_EN : DIFFICULTY_LABELS)[difficulty];
}

const LANGUAGE_LABELS_EN: Record<Language, string> = { amharic: 'Amharic', english: 'English' };

/** A test language's name in the interface language (the saved choice when none is given). */
export function languageLabel(language: Language, locale: UiLocale = getOptions().locale): string {
  return (locale === 'en' ? LANGUAGE_LABELS_EN : LANGUAGE_LABELS)[language];
}
