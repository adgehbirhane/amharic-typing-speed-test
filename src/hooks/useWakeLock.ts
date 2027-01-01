'use client';

import { useEffect } from 'react';

type WakeLockSentinelLike = { release: () => Promise<void>; released?: boolean };
type WakeLockNavigator = Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } };

/**
 * Keeps the screen from dimming or locking while `on` is true, as video players and games do
 * during play. Browsers drop the lock when the tab is hidden, so it is asked for again when the
 * page is visible. Where the browser has no Screen Wake Lock, nothing happens.
 */
export function useWakeLock(on: boolean): void {
  useEffect(() => {
    const nav = typeof navigator === 'undefined' ? null : (navigator as WakeLockNavigator);
    if (!on || !nav?.wakeLock) return;
    let lock: WakeLockSentinelLike | null = null;
    let stopped = false;
    const request = async () => {
      if (stopped || document.visibilityState !== 'visible') return;
      try {
        lock = await nav.wakeLock!.request('screen');
        if (stopped) void lock.release().catch(() => {});
      } catch {
        // Refused (for example on low battery): the game works the same.
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && (!lock || lock.released)) void request();
    };
    void request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
    };
  }, [on]);
}
