import { LeaderboardEntry, TypingResult } from '@/types/typing';
import { STORAGE_KEYS } from '@/lib/constants';

/**
 * Save typing result to localStorage
 */
export function saveTypingResult(result: TypingResult): void {
  try {
    const history = getTypingHistory();
    const newEntry: LeaderboardEntry = {
      id: Date.now().toString(),
      wpm: result.wpm,
      accuracy: result.accuracy,
      timestamp: Date.now(),
    };
    
    history.push(newEntry);
    
    // Keep only last 50 results
    if (history.length > 50) {
      history.splice(0, history.length - 50);
    }
    
    localStorage.setItem(STORAGE_KEYS.TEST_HISTORY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save typing result:', error);
  }
}

/**
 * Get typing history from localStorage
 */
export function getTypingHistory(): LeaderboardEntry[] {
  try {
    const history = localStorage.getItem(STORAGE_KEYS.TEST_HISTORY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Failed to get typing history:', error);
    return [];
  }
}

/**
 * Get leaderboard entries sorted by WPM
 */
export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const history = getTypingHistory();
    return history
      .sort((a, b) => b.wpm - a.wpm)
      .slice(0, 10); // Top 10
  } catch (error) {
    console.error('Failed to get leaderboard:', error);
    return [];
  }
}

/**
 * Save user preferences
 */
export function saveUserPreferences(preferences: {
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  theme: 'light' | 'dark';
}): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
  } catch (error) {
    console.error('Failed to save user preferences:', error);
  }
}

/**
 * Get user preferences
 */
export function getUserPreferences(): {
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  theme: 'light' | 'dark';
} {
  try {
    const preferences = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return preferences ? JSON.parse(preferences) : {
      duration: 60,
      difficulty: 'medium',
      theme: 'light',
    };
  } catch (error) {
    console.error('Failed to get user preferences:', error);
    return {
      duration: 60,
      difficulty: 'medium',
      theme: 'light',
    };
  }
}

/**
 * Clear all stored data
 */
export function clearAllData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.TEST_HISTORY);
    localStorage.removeItem(STORAGE_KEYS.USER_PREFERENCES);
    localStorage.removeItem(STORAGE_KEYS.LEADERBOARD);
  } catch (error) {
    console.error('Failed to clear data:', error);
  }
}
