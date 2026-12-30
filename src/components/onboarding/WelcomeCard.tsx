'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { useStoredValue } from '@/hooks/useStoredValue';
import { finishOnboarding, shouldWelcome } from '@/lib/onboarding';

/** Shown above the test to first-time visitors, until they set up, skip or take a test. */
export function WelcomeCard() {
  const show = useStoredValue(shouldWelcome, false);
  if (!show) return null;
  return (
    <div className="mx-auto mt-4 flex max-w-2xl flex-col items-center gap-3 rounded-2xl border border-main/40 bg-main/10 p-4 text-center sm:flex-row sm:text-left" data-testid="welcome-card">
      <Icon name="keyboard" size={32} motion="enter" className="shrink-0 text-main" />
      <div className="flex-1">
        <p className="font-semibold text-text">አዲስ ነዎት? በአንድ ደቂቃ እናዘጋጅልዎ</p>
        <p className="text-sm text-sub">ኪቦርድዎን እንፈትሽ፣ የመነሻ ፍጥነትዎን እንለካ፣ ዕለታዊ ግብ ይምረጡ። የአማርኛ ኪቦርድ ባይኖርዎትም መጻፍ ይችላሉ።</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link href="/start" className="btn-primary">
          እንጀምር
        </Link>
        <button type="button" onClick={() => finishOnboarding('skipped')} className="btn-secondary" aria-label="Dismiss">
          በኋላ
        </button>
      </div>
    </div>
  );
}
