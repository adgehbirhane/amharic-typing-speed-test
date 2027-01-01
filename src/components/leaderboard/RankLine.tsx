'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { getProfile } from '@/lib/profile';
import { speedLeaderboard, type RankedScore, type SpeedLeaderboard } from '@/lib/speedLeaderboard';
import { useT } from '@/hooks/useT';
import { queueScore } from '@/lib/offlineQueue';
import { getOptions } from '@/lib/options';

type State = { kind: 'idle' } | { kind: 'hidden' } | { kind: 'sending' } | { kind: 'ranked'; rank: number; size: number } | { kind: 'noname' } | { kind: 'failed' } | { kind: 'queued' };

/**
 * Under a ranked result: sends it to the shared board once, then shows today's rank.
 * Shows nothing when there is no shared board or the test was not a ranked kind.
 */
export function RankLine({ score, board = speedLeaderboard() }: { score: RankedScore | null; board?: SpeedLeaderboard }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const sent = useRef(false);
  const { t } = useT();

  useEffect(() => {
    if (!score || !board.available || sent.current) return;
    sent.current = true;
    // The person chose to stay off the leaderboards: nothing is sent.
    if (!getOptions().leaderboardVisible) {
      setState({ kind: 'hidden' });
      return;
    }
    const name = getProfile().name;
    if (!name) {
      setState({ kind: 'noname' });
      return;
    }
    // Offline: keep the result and send it when the device is back online.
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      queueScore(score, name);
      setState({ kind: 'queued' });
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
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          queueScore(score, name);
          setState({ kind: 'queued' });
        } else setState({ kind: 'failed' });
      }
    })();
  }, [score, board]);

  if (!score || !board.available || state.kind === 'idle') return null;
  const link = `/leaderboard?seconds=${score.seconds}&language=${score.language}`;
  return (
    <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm" aria-live="polite" data-testid="rank-line">
      <Icon name="trophy" size={16} motion="enter" className="text-main" />
      {state.kind === 'sending' && <span className="text-sub">{t('rank.sending')}</span>}
      {state.kind === 'ranked' && (
        <span className="text-text">
          {t('rank.today')} <span className="font-semibold text-main">#{state.rank}</span> {t('rank.of', { n: state.size })} ·{' '}
          <Link href={link} className="text-main underline-offset-4 hover:underline">
            {t('rank.view')}
          </Link>
        </span>
      )}
      {state.kind === 'noname' && (
        <span className="text-text">
          {t('rank.qualifies')}{' '}
          <Link href={link} className="text-main underline-offset-4 hover:underline">
            {t('rank.join')}
          </Link>
        </span>
      )}
      {state.kind === 'failed' && <span className="text-sub">{t('rank.failed')}</span>}
      {state.kind === 'hidden' && (
        <span className="text-sub">
          {t('rank.hidden')}{' '}
          <Link href="/settings#leaderboards" className="text-main underline-offset-4 hover:underline">
            {t('rank.change')}
          </Link>
        </span>
      )}
      {state.kind === 'queued' && <span className="text-sub">{t('rank.queued')}</span>}
    </p>
  );
}
