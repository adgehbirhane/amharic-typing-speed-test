'use client';

import React, { useEffect, useState } from 'react';
import { NameField } from '@/components/race/NameField';
import { Icon } from '@/components/icons/Icon';
import { useOnline } from '@/hooks/useOnline';
import type { DailyResult } from '@/lib/daily';
import { getProfile } from '@/lib/profile';
import { sharedLeaderboard, type BoardEntry, type SharedLeaderboard } from '@/lib/sharedLeaderboard';

/**
 * Today's shared leaderboard. Shown only when the site has a server; the official
 * (first) score is sent once a name is set. Sending again is harmless: the server
 * keeps the first.
 */
export function DailyBoard({ day, today, board = sharedLeaderboard() }: { day: string; today: DailyResult | null; board?: SharedLeaderboard }) {
  const [name, setName] = useState<string | null>(null);
  const [entries, setEntries] = useState<BoardEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const online = useOnline();

  useEffect(() => {
    setName(getProfile().name);
  }, []);

  useEffect(() => {
    if (!board.available || name === null || !online) return;
    let cancelled = false;
    setFailed(false);
    (async () => {
      try {
        // Results saved before the board existed have no time to check, so they stay on this device.
        if (today && name && today.elapsedMs && today.chars) {
          await board.submit(day, { wpm: today.wpm, accuracy: today.accuracy, elapsedMs: today.elapsedMs, chars: today.chars }, name);
        }
        const top = await board.top(day, 10);
        if (!cancelled) {
          setEntries(top);
          setFailed(false);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [board, day, today, name, online, attempt]);

  if (!board.available || name === null) return null;

  return (
    <section className="mx-auto mt-12 max-w-xl rounded-xl bg-sub-alt/40 p-4" data-testid="daily-board">
      <h2 className="mb-3 flex items-center gap-2 font-semibold text-main">
        <Icon name="trophy" motion="enter" size={18} /> የዛሬው የጋራ ሰንጠረዥ
      </h2>
      {!name && (
        <div className="mb-4">
          <NameField label="በሰንጠረዡ ላይ የሚታየው ስምዎ" onSaved={setName} />
        </div>
      )}
      {!online && !entries && <p className="text-sm text-sub">ሰንጠረዡ ከኢንተርኔት ጋር ሲገናኙ ይታያል።</p>}
      {online && failed && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-sub" role="alert">
          ሰንጠረዡን አሁን መጫን አልተቻለም።
          <button type="button" className="underline hover:text-text" onClick={() => setAttempt((n) => n + 1)}>
            እንደገና ሞክር
          </button>
        </p>
      )}
      {online && !failed && !entries && (
        <ol className="space-y-3 py-1" aria-label="Loading" data-testid="daily-board-loading">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-4 animate-pulse rounded bg-sub-alt motion-reduce:animate-none" style={{ width: `${85 - i * 15}%` }} />
          ))}
        </ol>
      )}
      {entries && entries.length === 0 && !failed && <p className="text-sm text-sub">እስካሁን ማንም አልተወዳደረም። የመጀመሪያው ይሁኑ!</p>}
      {entries && entries.length > 0 && (
        <ol className="divide-y divide-sub-alt text-sm">
          {entries.map((e, i) => (
            <li key={`${e.name}-${i}`} className={`flex items-center justify-between py-2 ${e.mine ? 'font-semibold text-main' : ''}`}>
              <span className="flex min-w-0 items-center gap-3">
                <span className="w-5 text-right tabular-nums text-sub">{i + 1}</span>
                <span className="truncate text-text">{e.name}{e.mine && ' (እርስዎ)'}</span>
              </span>
              <span className="tabular-nums text-text">
                <span className="font-semibold text-main">{e.wpm}</span> WPM · {e.accuracy}%
              </span>
            </li>
          ))}
        </ol>
      )}
      {!today && <p className="mt-3 text-xs text-sub">ፈተናውን ሲጨርሱ የመጀመሪያ ሙከራዎ እዚህ ይገባል።</p>}
    </section>
  );
}
