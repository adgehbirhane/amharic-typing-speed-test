import { getOptions } from '@/lib/options';
import {
  currentStreak,
  dayKey,
  getActivity,
  getDailyGoalMinutes,
  recordActivity,
  recordCharStats,
} from '@/lib/storage';
import type { Language } from '@/lib/typing/types';
import type { Notice } from '@/components/ui/NoticeText';

/**
 * Records practice time (and, for typing tests, which letters were missed),
 * then returns a short message when something worth celebrating happened:
 * the daily goal was reached, or the first practice of the day kept a streak
 * going. Honest encouragement only: no message when nothing changed.
 */
export function recordPractice(
  seconds: number,
  typed?: { language: Language; text: string; input: string; mistakePositions: ReadonlySet<number>; charTimes?: ReadonlyMap<number, number> },
  now = new Date(),
): Notice | null {
  if (typed) recordCharStats(typed.language, typed.text, typed.input, typed.mistakePositions, typed.charTimes);

  const before = getActivity();
  const today = dayKey(now);
  const goalSeconds = getDailyGoalMinutes() * 60;
  const hadToday = (before[today] ?? 0) > 0;
  const beforeToday = before[today] ?? 0;

  recordActivity(seconds, now);
  const after = getActivity();
  const afterToday = after[today] ?? 0;
  const en = getOptions().locale === 'en';

  if (beforeToday < goalSeconds && afterToday >= goalSeconds) {
    const minutes = getDailyGoalMinutes();
    return { icon: 'target', text: en ? `You reached today's ${minutes} minute goal!` : `የዛሬውን ${minutes} ደቂቃ ግብዎን አሳኩ!` };
  }
  if (!hadToday && afterToday > 0) {
    const streak = currentStreak(after, now);
    if (streak >= 2) return { icon: 'flame', text: en ? `${streak} days in a row! Keep it up tomorrow.` : `${streak} ቀን በተከታታይ! ነገም ይቀጥሉ።` };
  }
  return null;
}
