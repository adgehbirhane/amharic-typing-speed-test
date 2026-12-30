'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { getProfile } from '@/lib/profile';
import { speedLeaderboard, type RankedScore, type SpeedLeaderboard } from '@/lib/speedLeaderboard';

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ranked'; rank: number; size: number } | { kind: 'noname' } | { kind: 'failed' };

/**
 * Under a ranked result: sends it to the shared board once, then shows today's rank.
 * Shows nothing when there is no shared board or the test was not a ranked kind.
 */
export function RankLine({ score, board = speedLeaderboard() }: { score: RankedScore | null; board?: SpeedLeaderboard }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const sent = useRef(false);

  useEffect(() => {
    if (!score || !board.available || sent.current) return;
    sent.current = true;
    const name = getProfile().name;
    if (!name) {
      setState({ kind: 'noname' });
      return;
    }
    setState({ kind: 'sending' });
    (async () => {
      try {
        await board.submit(score, name);
        const { rows, size } = await board.board({ language: score.language, seconds: score.seconds, period: 'daily' }, 1);
        const mine = rows.find((r) => r.mine);
        setState(mine ? { kind: 'ranked', rank: mine.rank, size } : { kind: 'failed' });
      } catch {
        setState({ kind: 'failed' });
      }
    })();
  }, [score, board]);

  if (!score || !board.available || state.kind === 'idle') return null;
  const link = `/leaderboard?seconds=${score.seconds}&language=${score.language}`;
  return (
    <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm" aria-live="polite" data-testid="rank-line">
      <Icon name="trophy" size={16} motion="enter" className="text-main" />
      {state.kind === 'sending' && <span className="text-sub">ውጤቱ ወደ ሰንጠረዡ እየተላከ ነው…</span>}
      {state.kind === 'ranked' && (
        <span className="text-text">
          የዛሬ ደረጃዎ <span className="font-semibold text-main">#{state.rank}</span> ከ{state.size} ·{' '}
          <Link href={link} className="text-main underline-offset-4 hover:underline">
            ሰንጠረዡን ይመልከቱ
          </Link>
        </span>
      )}
      {state.kind === 'noname' && (
        <span className="text-text">
          ይህ ውጤት ለሰንጠረዡ ይበቃል።{' '}
          <Link href={link} className="text-main underline-offset-4 hover:underline">
            ስም አስገብተው ይቀላቀሉ
          </Link>
        </span>
      )}
      {state.kind === 'failed' && <span className="text-sub">ውጤቱን አሁን ወደ ሰንጠረዡ መላክ አልተቻለም።</span>}
    </p>
  );
}
