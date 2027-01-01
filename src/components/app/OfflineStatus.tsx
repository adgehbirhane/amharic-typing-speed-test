'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useOnline } from '@/hooks/useOnline';
import { defineText, useText } from '@/hooks/useText';
import { flushScores } from '@/lib/offlineQueue';
import { speedLeaderboard } from '@/lib/speedLeaderboard';
import { getOptions } from '@/lib/options';

const TEXT = defineText(
  {
    loc: 'am',
    offline: 'ከኢንተርኔት ውጪ ነዎት',
    offlineHint: 'ልምምድ፣ ትምህርቶች እና ጨዋታዎች እንደተለመደው ይሠራሉ፤ ውጤቶችዎ በዚህ መሣሪያ ይቀመጣሉ።',
    back: 'ተመልሰው ተገናኝተዋል',
    sent: (n: number) => `${n} ውጤት ወደ ሰንጠረዡ ተልኳል`,
  },
  {
    loc: 'en',
    offline: 'You are offline',
    offlineHint: 'Practice, lessons and games work as usual, and your results are saved on this device.',
    back: 'Back online',
    sent: (n: number) => (n === 1 ? '1 result sent to the leaderboard' : `${n} results sent to the leaderboard`),
  },
);

/**
 * A small notice while the device is offline, and a short "back online" when it returns.
 * On reconnecting it also sends leaderboard results that were finished offline.
 */
export function OfflineStatus() {
  const T = useText(TEXT);
  const online = useOnline();
  const [back, setBack] = useState<string | null>(null);
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setBack(null);
      return;
    }
    let cancelled = false;
    const board = speedLeaderboard();
    const reconnected = wasOffline.current;
    wasOffline.current = false;
    (async () => {
      const sent = board.available && getOptions().leaderboardVisible ? await flushScores((score, name) => board.submit(score, name)).catch(() => 0) : 0;
      if (cancelled || (!reconnected && sent === 0)) return;
      setBack(sent > 0 ? `${T.back} · ${T.sent(sent)}` : T.back);
    })();
    return () => {
      cancelled = true;
    };
  }, [online, T]);

  useEffect(() => {
    if (!back) return;
    const id = window.setTimeout(() => setBack(null), 4000);
    return () => window.clearTimeout(id);
  }, [back]);

  if (online && !back) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4" aria-live="polite">
      <div
        className="toast-in pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full border border-sub/30 bg-sub-alt/95 px-4 py-2 text-sm shadow-lg backdrop-blur"
        role="status"
        data-testid="offline-status"
        title={online ? undefined : T.offlineHint}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={online ? 'text-main' : 'text-sub'} aria-hidden="true">
          {online ? (
            <>
              <path d="M5 12.6a10 10 0 0 1 14 0" />
              <path d="M8.5 16.1a5 5 0 0 1 7 0" />
              <path d="M12 19.6h.01" />
            </>
          ) : (
            <>
              <path d="M2 2l20 20" />
              <path d="M8.5 16.1a5 5 0 0 1 7 0" />
              <path d="M5 12.6a10 10 0 0 1 5.2-2.7" />
              <path d="M19 12.6a10 10 0 0 0-2.4-1.7" />
              <path d="M12 19.6h.01" />
            </>
          )}
        </svg>
        <span className="font-medium text-text">{online ? back : T.offline}</span>
        {!online && <span className="hidden text-sub sm:inline">· {T.offlineHint}</span>}
      </div>
    </div>
  );
}
