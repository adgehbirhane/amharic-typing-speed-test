'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { getProfile } from '@/lib/profile';
import {
  MIN_RANKED_ACCURACY,
  MIN_RANKED_WPM,
  speedLeaderboard,
  type RankedScore,
  type SpeedLeaderboard,
  type UnrankedReason,
} from '@/lib/speedLeaderboard';
import { classifyError } from '@/lib/supabase/errors';
import { useT } from '@/hooks/useT';
import { queueScore } from '@/lib/offlineQueue';
import { getOptions } from '@/lib/options';
import { languageLabel } from '@/lib/typing/labels';
import type { Language } from '@/lib/typing/types';

type Failure = 'offline' | 'setup' | 'server';
type State =
  | { kind: 'idle' }
  | { kind: 'hidden' }
  | { kind: 'sending' }
  | { kind: 'ranked'; rank: number; size: number }
  | { kind: 'noname' }
  | { kind: 'failed'; why: Failure; code?: string }
  | { kind: 'queued' };

/** Why a finished test was not ranked, with the numbers that fell short. */
export interface Unranked {
  reason: UnrankedReason;
  language: Language;
  wpm: number;
  accuracy: number;
}

function failureOf(error: unknown): { why: Failure; code?: string } {
  const problem = classifyError(error);
  const raw = error as { code?: unknown; message?: unknown } | null;
  const code = typeof raw?.code === 'string' && raw.code ? raw.code : typeof raw?.message === 'string' ? raw.message.slice(0, 60) : undefined;
  if (problem === 'offline') return { why: 'offline', code };
  if (problem === 'not-set-up') return { why: 'setup', code };
  return { why: 'server', code };
}

/**
 * Under a result: sends a ranked result to the shared board once and shows its all-time rank,
 * or says plainly why the result was not ranked.
 */
export function RankLine({ score, unranked, board = speedLeaderboard() }: { score: RankedScore | null; unranked?: Unranked | null; board?: SpeedLeaderboard }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const sent = useRef(false);
  const { t } = useT();

  const send = useCallback(
    async (s: RankedScore, name: string) => {
      setState({ kind: 'sending' });
      try {
        await board.submit(s, name);
      } catch (error) {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          queueScore(s, name);
          setState({ kind: 'queued' });
        } else setState({ kind: 'failed', ...failureOf(error) });
        return;
      }
      try {
        const { rows, size } = await board.board(
          { language: s.language, seconds: s.seconds, period: 'alltime', difficulty: s.difficulty ?? 'medium' },
          1,
        );
        const mine = rows.find((r) => r.mine);
        setState(mine ? { kind: 'ranked', rank: mine.rank, size } : { kind: 'failed', why: 'server' });
      } catch (error) {
        setState({ kind: 'failed', ...failureOf(error) });
      }
    },
    [board],
  );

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
    void send(score, name);
  }, [score, board, send]);

  if (!board.available) return null;

  if (!score) {
    if (!unranked) return null;
    const why =
      unranked.reason === 'accuracy'
        ? t('rank.why.accuracy', { min: MIN_RANKED_ACCURACY, value: Math.round(unranked.accuracy * 10) / 10 })
        : unranked.reason === 'speed'
          ? t('rank.why.speed', { min: MIN_RANKED_WPM[unranked.language], value: Math.round(unranked.wpm), language: languageLabel(unranked.language) })
          : t(`rank.why.${unranked.reason}`);
    return (
      <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-sub" aria-live="polite" data-testid="rank-line" data-ranked="false">
        <Icon name="trophy" size={16} motion="none" className="text-sub" />
        <span>
          {t('rank.notRanked')} {why}
        </span>
        <Link href="/leaderboard#rules" className="text-main underline-offset-4 hover:underline">
          {t('rank.view')}
        </Link>
      </p>
    );
  }

  if (state.kind === 'idle') return null;
  const link = `/leaderboard?seconds=${score.seconds}&language=${score.language}&difficulty=${score.difficulty ?? 'medium'}&period=alltime`;
  return (
    <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm" aria-live="polite" data-testid="rank-line" data-ranked="true">
      <Icon name="trophy" size={16} motion="enter" className="text-main" />
      {state.kind === 'sending' && <span className="text-sub">{t('rank.sending')}</span>}
      {state.kind === 'ranked' && (
        <span className="text-text">
          {t('rank.alltime')} <span className="font-semibold text-main">#{state.rank}</span> {t('rank.of', { n: state.size })} ·{' '}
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
      {state.kind === 'failed' && (
        <span className="text-sub">
          {t('rank.failed')} {t(`rank.why.${state.why}`)}
          {state.code && <span className="ml-1 text-xs text-sub/80">({state.code})</span>}{' '}
          <button type="button" className="text-main underline-offset-4 hover:underline" onClick={() => void send(score, getProfile().name)}>
            {t('rank.retry')}
          </button>
        </span>
      )}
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
