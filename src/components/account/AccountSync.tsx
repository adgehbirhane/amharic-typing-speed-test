'use client';

import { useEffect, useRef } from 'react';
import { STORAGE_EVENT } from '@/lib/storage';
import { accountsAvailable, syncNow } from '@/lib/sync/account';
import { isApplyingSync } from '@/lib/sync/local';
import { useAccount } from './useAccount';

/** Wait this long after the last change before saving to the account. */
const SAVE_AFTER_MS = 4000;

/**
 * Keeps a signed-in person's progress in their account: it syncs on sign-in, a few
 * seconds after anything changes, and when they come back to the tab.
 */
export function AccountSync() {
  const account = useAccount();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!account || !accountsAvailable()) return;
    const run = () => void syncNow().catch(() => {});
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
  }, [account]);

  return null;
}
