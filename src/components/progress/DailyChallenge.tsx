'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import { FixedTextTest, type FinishOutcome } from '@/components/typing/FixedTextTest';
import { challengeNumber, dailyPassage, shareText, type DailyResult } from '@/lib/daily';
import { dailyLeaderboard, personalRank } from '@/lib/dailyLeaderboard';
import { sharedLeaderboard } from '@/lib/sharedLeaderboard';
import { DailyBoard } from './DailyBoard';
import { recordPractice } from '@/lib/progress';
import { addHistory, dayKey } from '@/lib/storage';
import type { FinishDetails } from '@/hooks/useTypingSession';
import type { TypingResult } from '@/lib/typing/types';
import { PageHeader } from '@/components/layout/PageHeader';

const SITE_URL = 'https://typeamharic.netlify.app/daily';

function ShareButton({ result }: { result: Pick<DailyResult, 'day' | 'wpm' | 'accuracy'> }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const text = shareText(result, SITE_URL);
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // The person closed the share sheet: nothing to do.
    }
  };
  return (
    <button type="button" onClick={share} className="btn-secondary">
      <Share2 size={16} /> {copied ? 'ተቀድቷል!' : 'አጋራ'}
    </button>
  );
}

export function DailyChallenge() {
  const [day, setDay] = useState<string | null>(null);
  const [today, setToday] = useState<DailyResult | null>(null);
  const [history, setHistory] = useState<DailyResult[]>([]);

  const refresh = useCallback(async (d: string) => {
    setToday(await dailyLeaderboard.get(d));
    setHistory(await dailyLeaderboard.history());
  }, []);

  useEffect(() => {
    const d = dayKey();
    setDay(d);
    void refresh(d);
  }, [refresh]);

  const createText = useCallback(() => (day ? dailyPassage(day) : ''), [day]);

  const onFinish = useCallback(
    (result: TypingResult, details: FinishDetails): FinishOutcome => {
      if (!day) return { previousBest: null };
      const wpm = Math.round(result.wpm);
      const accuracy = Math.round(result.accuracy);
      const official = !today;
      const notice = recordPractice(result.elapsedMs / 1000, { language: 'amharic', ...details });
      addHistory({ mode: 'daily', language: 'amharic', wpm, accuracy, rawWpm: Math.round(result.rawWpm), elapsedMs: result.elapsedMs });
      const elapsedMs = Math.round(result.elapsedMs);
      const chars = Math.round((result.cpm * result.elapsedMs) / 60000);
      void dailyLeaderboard.submit(day, { wpm, accuracy, elapsedMs, chars }).then(() => refresh(day));
      const shared = official ? { day, wpm, accuracy } : { day, wpm: today.wpm, accuracy: today.accuracy };
      return {
        previousBest: today ? today.bestWpm : null,
        notice: official
          ? notice ?? { icon: 'calendar', text: 'ይህ የዛሬው ይፋዊ ውጤትዎ ነው። ነገ አዲስ ፈተና ይጠብቅዎታል።' }
          : `ልምምድ ነበር፤ የዛሬው ይፋዊ ውጤትዎ ${today.wpm} ቃላት በደቂቃ ነው።`,
        actions: <ShareButton result={shared} />,
      };
    },
    [day, today, refresh],
  );

  if (!day) return null;
  const rank = personalRank(day, history);

  return (
    <div className="page page-gutter">
      <PageHeader
        icon="calendar"
        title={<>ዕለታዊ ፈተና #{challengeNumber(day)}</>}
        subtitle="ዛሬ ሁሉም ሰው ይህንኑ አንቀጽ ይተይባል። የመጀመሪያ ሙከራዎ ይፋዊ ውጤትዎ ነው፤ ውጤትዎን ለጓደኞችዎ ያጋሩ።"
      />
      <div className="mb-6">
        {today && (
          <p className="inline-flex flex-wrap items-center gap-x-2 rounded-full bg-sub-alt/60 px-4 py-1.5 text-sm text-text">
            የዛሬው ውጤትዎ: <span className="font-semibold text-main">{today.wpm} WPM</span> · {today.accuracy}%
            {rank !== null && history.length > 1 && <> · ከ{history.length} ቀናትዎ {rank}ኛ</>}
          </p>
        )}
      </div>

      <FixedTextTest
        createText={createText}
        configKey={`daily-${day}`}
        language="amharic"
        kindLabel={`${'ዕለታዊ ፈተና'} #${challengeNumber(day)}`}
        onFinish={onFinish}
        allowNext={false}
      />

      <DailyBoard day={day} today={today} />

      {history.length > 0 && (
        <section className="mx-auto mt-12 max-w-xl rounded-xl bg-sub-alt/40 p-4">
          <h2 className="mb-3 font-semibold text-main">የእርስዎ ዕለታዊ ውጤቶች</h2>
          <ul className="divide-y divide-sub-alt text-sm">
            {history.slice(0, 14).map((h) => (
              <li key={h.day} className="flex items-center justify-between py-2">
                <span className="text-sub">
                  #{challengeNumber(h.day)} · {h.day}
                </span>
                <span className="tabular-nums text-text">
                  <span className="font-semibold text-main">{h.wpm}</span> WPM · {h.accuracy}%
                  {h.attempts > 1 && <span className="text-sub"> · ምርጥ {h.bestWpm}</span>}
                </span>
              </li>
            ))}
          </ul>
          {!sharedLeaderboard().available && (
            <p className="mt-3 text-xs text-sub">ውጤቶች በዚህ መሣሪያ ላይ ብቻ ይቀመጣሉ።</p>
          )}
        </section>
      )}
    </div>
  );
}
