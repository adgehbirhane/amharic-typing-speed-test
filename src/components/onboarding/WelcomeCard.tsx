'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { useStoredValue } from '@/hooks/useStoredValue';
import { finishOnboarding, shouldWelcome } from '@/lib/onboarding';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    title: 'አዲስ ነዎት? በአንድ ደቂቃ እናዘጋጅልዎ',
    text: 'ኪቦርድዎን እንፈትሽ፣ የመነሻ ፍጥነትዎን እንለካ፣ ዕለታዊ ግብ ይምረጡ። የአማርኛ ኪቦርድ ባይኖርዎትም መጻፍ ይችላሉ።',
    start: 'እንጀምር',
    later: 'በኋላ',
  },
  {
    title: 'New here? Get set up in a minute',
    text: 'We\'ll check your keyboard, measure your starting speed and set a daily goal. You can type Amharic even without an Amharic keyboard.',
    start: 'Let\'s start',
    later: 'Later',
  },
);


/** Shown above the test to first-time visitors, until they set up, skip or take a test. */
export function WelcomeCard() {
  const T = useText(TEXT);
  const show = useStoredValue(shouldWelcome, false);
  if (!show) return null;
  return (
    <div className="mx-auto mt-4 flex max-w-2xl flex-col items-center gap-3 rounded-2xl border border-main/40 bg-main/10 p-4 text-center sm:flex-row sm:text-left" data-testid="welcome-card">
      <Icon name="keyboard" size={32} motion="enter" className="shrink-0 text-main" />
      <div className="flex-1">
        <p className="font-semibold text-text">{T.title}</p>
        <p className="text-sm text-sub">{T.text}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link href="/start" className="btn-primary">
          {T.start}
        </Link>
        <button type="button" onClick={() => finishOnboarding('skipped')} className="btn-secondary" aria-label="Dismiss">
          {T.later}
        </button>
      </div>
    </div>
  );
}
