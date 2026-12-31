'use client';

import React from 'react';
import Link from 'next/link';
import { useStoredValue } from '@/hooks/useStoredValue';
import { currentStreak, dayKey, getActivity, getDailyGoalMinutes } from '@/lib/storage';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    streak: (n: number) => `${n} ቀን በተከታታይ`,
    start: 'ዛሬ ተከታታይ ቀናትዎን ይጀምሩ',
    today: 'ዛሬ',
    min: 'ደቂቃ',
    met: 'ግብ ተሳክቷል',
    daily: 'የዛሬው ዕለታዊ ፈተና →',
  },
  {
    streak: (n: number) => `${n} day streak`,
    start: 'Start your streak today',
    today: 'Today',
    min: 'min',
    met: 'Goal met',
    daily: 'Today\'s daily challenge →',
  },
);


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
  const T = useText(TEXT);
  const habit = useStoredValue(readHabit, { streak: 0, todayMinutes: 0, goal: 10 });
  const done = habit.todayMinutes >= habit.goal;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-sub" data-testid="habit-strip">
      <Link href="/progress" className="icon-trigger inline-flex items-center gap-1.5 hover:text-main">
        <Icon name="flame" size={16} motion={habit.streak > 0 ? 'enter loop' : 'enter hover'} className="text-main" />
        {habit.streak > 0 ? T.streak(habit.streak) : T.start}
      </Link>
      <Link href="/progress" className="icon-trigger inline-flex items-center gap-1.5 hover:text-main">
        <Icon name="target" size={16} motion="enter hover" className="text-main" />
        {T.today} {Math.min(habit.todayMinutes, habit.goal)}/{habit.goal} {T.min}
        {done && <Icon name="check" size={14} className="text-success" title={T.met} />}
      </Link>
      <Link href="/daily" className="text-main hover:underline">
        {T.daily}
      </Link>
    </div>
  );
}
