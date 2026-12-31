export type Language = 'amharic' | 'english';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type TestMode = 'time' | 'words' | 'quote' | 'zen';

export const TIME_OPTIONS = [15, 30, 60, 120] as const;
export const WORD_OPTIONS = [10, 25, 50, 100] as const;

export type TimeOption = (typeof TIME_OPTIONS)[number];
export type WordOption = (typeof WORD_OPTIONS)[number];

export interface TestSettings {
  mode: TestMode;
  duration: TimeOption;
  wordCount: WordOption;
  difficulty: Difficulty;
  language: Language;
  /** Topic of the passage for Amharic timed and quote tests. */
  topic?: import('@/lib/topics/texts').TopicId;
  /** Words mode: add sentence marks. */
  punctuation?: boolean;
  /** Words mode: mix in numbers. */
  numbers?: boolean;
}

/** One per-second sample, used for the results chart and consistency. */
export interface SpeedSample {
  second: number;
  /** Average net WPM from the start of the test up to this second. */
  wpm: number;
  /** Raw WPM typed during this one second only. */
  raw: number;
  /** Characters committed as mistakes during this second. */
  errors: number;
}

export interface TypingResult {
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  correctWords: number;
  /** Mistakes the typist made, including ones they later corrected. */
  mistakes: number;
  elapsedMs: number;
  samples: SpeedSample[];
}

/** Tests outside the four main modes. */
export type ExtraMode = 'practice' | 'daily' | 'lesson' | 'custom';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  wpm: number;
  rawWpm?: number;
  cpm?: number;
  accuracy: number;
  consistency?: number;
  mode?: TestMode | ExtraMode;
  language?: Language;
  difficulty?: Difficulty;
  /** Seconds for time mode, number of words for words mode. */
  length?: number;
  elapsedMs?: number;
}
