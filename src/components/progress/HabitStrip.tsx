'use client';

import React from 'react';
import Link from 'next/link';
import { useStoredValue } from '@/hooks/useStoredValue';
import { currentStreak, dayKey, getActivity, getDailyGoalMinutes } from '@/lib/storage';

function readHabit() {
  const activity = getActivity();
  return {
    streak: currentStreak(activity),
    todayMinutes: Math.floor((activity[dayKey()] ?? 0) / 60),
    goal: getDailyGoalMinutes(),
  };
}

/** Streak, today's goal and a link to the daily challenge, shown above the test. */
export function HabitStrip() {
  const habit = useStoredValue(readHabit, { streak: 0, todayMinutes: 0, goal: 10 });
  const done = habit.todayMinutes >= habit.goal;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-sub" data-testid="habit-strip">
      <Link href="/progress" className="hover:text-main">
        {habit.streak > 0 ? `🔥 ${habit.streak} ቀን በተከታታይ` : '🔥 ዛሬ ተከታታይ ቀናትዎን ይጀምሩ'}
      </Link>
      <Link href="/progress" className="hover:text-main">
        🎯 ዛሬ {Math.min(habit.todayMinutes, habit.goal)}/{habit.goal} ደቂቃ{done ? ' ✓' : ''}
      </Link>
      <Link href="/daily" className="text-main hover:underline">
        የዛሬው ዕለታዊ ፈተና →
      </Link>
    </div>
  );
}
