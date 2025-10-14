import { TypingResult } from '@/types/typing';

/**
 * Calculate Words Per Minute (WPM) for Amharic text
 * For Amharic, we consider each character as a "word" since Amharic doesn't use spaces between words
 */
export function calculateWPM(
  correctCharacters: number,
  timeElapsed: number
): number {
  if (timeElapsed <= 0) return 0;
  
  // Convert time from milliseconds to minutes
  const minutes = timeElapsed / (1000 * 60);
  
  // For Amharic, we calculate WPM based on characters typed correctly
  // Standard WPM calculation: (characters / 5) / minutes
  return Math.round((correctCharacters / 5) / minutes);
}

/**
 * Calculate typing accuracy percentage
 */
export function calculateAccuracy(
  totalCharacters: number,
  errors: number
): number {
  if (totalCharacters === 0) return 100;
  
  const correctCharacters = totalCharacters - errors;
  return Math.round((correctCharacters / totalCharacters) * 100);
}

/**
 * Calculate Raw WPM (including errors)
 */
export function calculateRawWPM(
  totalCharacters: number,
  timeElapsed: number
): number {
  if (timeElapsed <= 0) return 0;

  // Convert time from milliseconds to minutes
  const minutes = timeElapsed / (1000 * 60);

  // Raw WPM includes all characters typed (correct and incorrect)
  return Math.round((totalCharacters / 5) / minutes);
}

/**
 * Generate a complete typing result
 */
export function generateTypingResult(
  correctCharacters: number,
  totalCharacters: number,
  errors: number,
  timeElapsed: number
): TypingResult {
  const incorrectCharacters = errors;

  return {
    wpm: calculateWPM(correctCharacters, timeElapsed),
    rawWpm: calculateRawWPM(totalCharacters, timeElapsed),
    accuracy: calculateAccuracy(totalCharacters, errors),
    timeElapsed,
    totalCharacters,
    correctCharacters,
    incorrectCharacters,
    errors,
  };
}

/**
 * Format time in MM:SS format
 */
export function formatTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format time for countdown timer
 */
export function formatCountdown(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  if (minutes > 0) {
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
  return seconds.toString();
}

/**
 * Get performance level based on WPM and accuracy
 */
export function getPerformanceLevel(wpm: number, accuracy: number): string {
  if (wpm >= 60 && accuracy >= 95) return 'Expert';
  if (wpm >= 40 && accuracy >= 90) return 'Advanced';
  if (wpm >= 20 && accuracy >= 80) return 'Intermediate';
  return 'Beginner';
}

/**
 * Calculate remaining time for countdown timer
 */
export function calculateRemainingTime(
  startTime: number,
  duration: number
): number {
  const elapsed = Date.now() - startTime;
  const remaining = duration * 1000 - elapsed;
  return Math.max(0, remaining);
}
