export interface TypingTestState {
  isStarted: boolean;
  isFinished: boolean;
  currentText: string;
  userInput: string;
  startTime: number | null;
  endTime: number | null;
  errors: number;
  totalCharacters: number;
  correctCharacters: number;
}

export interface TypingResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  timeElapsed: number;
  totalCharacters: number;
  correctCharacters: number;
  incorrectCharacters: number;
  errors: number;
}

export interface TestConfig {
  duration: number; // in seconds
  textLength: 'short' | 'medium' | 'long';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LeaderboardEntry {
  id: string;
  wpm: number;
  accuracy: number;
  timestamp: number;
  name?: string;
}

export type AmharicTextSample = {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
};
