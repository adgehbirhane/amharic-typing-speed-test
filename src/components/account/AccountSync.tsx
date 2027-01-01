'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { STORAGE_EVENT } from '@/lib/storage';
import { accountsAvailable, autoSyncOn, syncNow } from '@/lib/sync/account';
import { isApplyingSync } from '@/lib/sync/local';
import { savePublicProfile } from '@/lib/sync/publicProfile';
import { getProfile, saveProfileName } from '@/lib/profile';
import { cleanName } from '@/lib/race/race';
import { useStoredValue } from '@/hooks/useStoredValue';
import { defineText, useText } from '@/hooks/useText';
import { useAccount } from './useAccount';

/** Wait this long after the last change before saving to the account. */
const SAVE_AFTER_MS = 4000;

const TEXT = defineText(
  {
    choose: 'በዚህ መሣሪያ ላይ የሌላ አካውንት እድገት አለ።',
    decide: 'ምን እንደሚሆን ይምረጡ',
  },
  {
    choose: 'This device has progress from another account.',
    decide: 'Choose what happens to it',
  },
);

/**
 * Keeps a signed-in person's progress in their account: it syncs on sign-in, a few
 * seconds after anything changes, and when they come back to the tab. Progress done
 * before signing in is added to the account the first time. It does nothing when the
 * person turned automatic sync off on this device, and it never mixes in progress
 * that another account left here without asking first.
 */
export function AccountSync() {
  const T = useText(TEXT);
  const account = useAccount();
  const auto = useStoredValue(autoSyncOn, true);
  const timer = useRef<number | undefined>(undefined);
  const [choice, setChoice] = useState(false);

  useEffect(() => {
    setChoice(false);
    if (!account || !accountsAvailable() || !auto) return;
    let waiting = false;
    const run = () => {
      if (waiting) return;
      void syncNow()
        .then((outcome) => {
          if (outcome.kind === 'needs-choice') {
            // Stop syncing by itself until the person has chosen on the Account page.
            waiting = true;
            setChoice(true);
          }
        })
        .catch(() => {});
    };
    run();
    const later = (event: Event) => {
      const key = (event as CustomEvent<string>).detail;
      if (isApplyingSync() || (typeof key === 'string' && key.startsWith('amharic-typing-sync'))) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(run, SAVE_AFTER_MS);
    };
    const onVisible = () => document.visibilityState === 'visible' && run();
    window.addEventListener(STORAGE_EVENT, later);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', run);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener(STORAGE_EVENT, later);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', run);
    };
  }, [account, auto]);

  // The name and photo leaderboards show, kept up to date whether or not progress syncs by itself.
  useEffect(() => {
    if (!account || !accountsAvailable()) return;
    // Someone who never picked a leaderboard name gets their Google first name, which they can change.
    if (!getProfile().name && account.name) {
      const first = cleanName(account.name.trim().split(/\s+/)[0] ?? '');
      if (first) saveProfileName(first);
    }
    let timer: number | undefined;
    const save = () => void savePublicProfile(account).catch(() => {});
    save();
    const onChange = (event: Event) => {
      const key = (event as CustomEvent<string>).detail;
      if (key !== 'amharic-typing-options' && key !== 'amharic-typing-profile') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(save, 800);
    };
    window.addEventListener(STORAGE_EVENT, onChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(STORAGE_EVENT, onChange);
    };
  }, [account]);

  if (!choice) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4" aria-live="polite">
      <div className="toast-in pointer-events-auto flex max-w-md flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-sub/30 bg-sub-alt/95 px-4 py-2.5 text-sm shadow-lg backdrop-blur" role="status" data-testid="sync-choice-toast">
        <span className="text-text">{T.choose}</span>
        <Link href="/account#sync" className="font-medium text-main underline-offset-4 hover:underline" onClick={() => setChoice(false)}>
          {T.decide}
        </Link>
      </div>
    </div>
  );
}
