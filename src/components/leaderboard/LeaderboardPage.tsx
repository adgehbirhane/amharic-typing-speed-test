'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NameField } from '@/components/race/NameField';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { Tabs } from '@/components/ui/Tabs';
import { useOnline } from '@/hooks/useOnline';
import { useStoredValue } from '@/hooks/useStoredValue';
import { getProfile } from '@/lib/profile';
import {
  localBests,
  MIN_RANKED_ACCURACY,
  RANKED_SECONDS,
  speedLeaderboard,
  type BoardPeriod,
  type BoardRow,
  type RankedSeconds,
  type SpeedLeaderboard,
} from '@/lib/speedLeaderboard';
import { getHistory } from '@/lib/storage';
import { classifyError, type ServiceProblem } from '@/lib/supabase/errors';
import { getOptions } from '@/lib/options';
import { languageLabel } from '@/lib/typing/labels';
import type { HistoryEntry, Language } from '@/lib/typing/types';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    today: 'የዛሬ',
    alltime: 'የምንጊዜም',
    seconds: (s: number) => `${s} ሰከንድ`,
    you: 'እርስዎ',
    name: 'ስም',
    raw: 'ጥሬ',
    accuracy: 'ትክክለኛነት',
    consistency: 'ወጥነት',
    date: 'ቀን',
    deviceOnly: 'የጋራ ሰንጠረዡ ገና አልተከፈተም። እስከዚያው የዚህ መሣሪያ ምርጥ ውጤቶች እነዚህ ናቸው።',
    empty: 'እስካሁን ምንም ውጤት የለም። የመጀመሪያው ይሁኑ!',
    take: (s: number) => `የ${s} ሰከንድ ፈተና ውሰድ`,
    offline: 'ሰንጠረዡ ከኢንተርኔት ጋር ሲገናኙ ይታያል።',
    failed: 'ሰንጠረዡን አሁን መጫን አልተቻለም።',
    failedOffline: 'ወደ አገልጋዩ መድረስ አልተቻለም። ግንኙነትዎን ይፈትሹና እንደገና ይሞክሩ።',
    notReady: 'የጋራ ሰንጠረዡ ገና ሙሉ በሙሉ አልተዘጋጀም። እስከዚያው የዚህ መሣሪያ ምርጥ ውጤቶች እነዚህ ናቸው።',
    retrying: 'እንደገና እየሞከርን ነው…',
    stillFailing: (time: string) => `አሁንም አልተሳካም (${time})።`,
    details: 'ዝርዝር',
    hiddenNote: 'በሰንጠረዦች ላይ ላለመታየት መርጠዋል፤ ውጤቶችዎ አይላኩም።',
    showMe: 'አሳየኝ',
    retry: 'እንደገና ሞክር',
    count: (n: number) => `${n} ተወዳዳሪዎች`,
    todayUtc: ' ዛሬ (በዓለም ሰዓት UTC)',
    joinTitle: 'በሰንጠረዡ ላይ ይታዩ',
    joinHint: 'ስም ሲያስገቡ የ15 እና የ60 ሰከንድ ውጤቶችዎ በራሳቸው ይገባሉ።',
  },
  {
    today: 'Today',
    alltime: 'All time',
    seconds: (s: number) => `${s} seconds`,
    you: 'you',
    name: 'Name',
    raw: 'Raw',
    accuracy: 'Accuracy',
    consistency: 'Consistency',
    date: 'Date',
    deviceOnly: 'The shared leaderboard is not open yet. Until then, these are the best results on this device.',
    empty: 'No results yet. Be the first!',
    take: (s: number) => `Take a ${s} second test`,
    offline: 'The leaderboard shows when you are online.',
    failed: 'Could not load the leaderboard just now.',
    failedOffline: 'Could not reach the server. Check your connection and try again.',
    notReady: 'The shared leaderboard is not fully set up yet. Until then, these are the best results on this device.',
    retrying: 'Trying again…',
    stillFailing: (time: string) => `Still not loading (tried at ${time}).`,
    details: 'Details',
    hiddenNote: 'You chose not to appear on leaderboards, so your results are not sent.',
    showMe: 'Show me',
    retry: 'Try again',
    count: (n: number) => `${n} typists`,
    todayUtc: ' today (UTC)',
    joinTitle: 'Show up on the leaderboard',
    joinHint: 'Add a name and your 15 and 60 second results are entered for you.',
  },
);



function formatDate(iso: string | number): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function Row({ row }: { row: BoardRow }) {
  const T = useText(TEXT);
  return (
    <tr className={`border-b border-sub-alt/60 last:border-0 ${row.mine ? 'bg-main/10' : ''}`} aria-current={row.mine ? 'true' : undefined}>
      <td className="px-3 py-2.5 tabular-nums text-sub">{row.rank <= 3 ? <span className="font-semibold text-main">{row.rank}</span> : row.rank}</td>
      <td className="max-w-[12rem] px-3 py-2.5 text-text">
        <span className="flex min-w-0 items-center gap-2">
          {row.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.avatar} alt="" width={22} height={22} referrerPolicy="no-referrer" className="h-[22px] w-[22px] shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-sub-alt text-[0.7rem] font-semibold uppercase text-sub" aria-hidden="true">
              {row.name.trim()[0] ?? '?'}
            </span>
          )}
          <span className="truncate">{row.name}</span>
          {row.mine && <span className="shrink-0 text-xs text-main">({T.you})</span>}
        </span>
      </td>
      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-main">{row.wpm}</td>
      <td className="hidden px-3 py-2.5 text-right tabular-nums text-sub sm:table-cell">{row.raw}</td>
      <td className="px-3 py-2.5 text-right tabular-nums">{row.accuracy.toFixed(1)}%</td>
      <td className="hidden px-3 py-2.5 text-right tabular-nums text-sub md:table-cell">{Math.round(row.consistency)}%</td>
      <td className="hidden px-3 py-2.5 text-right text-sub sm:table-cell">{formatDate(row.at)}</td>
    </tr>
  );
}

function TableHead() {
  const T = useText(TEXT);
  return (
    <thead>
      <tr className="border-b border-sub-alt text-left text-xs text-sub">
        <th className="px-3 py-2 font-medium">#</th>
        <th className="px-3 py-2 font-medium">{T.name}</th>
        <th className="px-3 py-2 text-right font-medium">WPM</th>
        <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">{T.raw}</th>
        <th className="px-3 py-2 text-right font-medium">{T.accuracy}</th>
        <th className="hidden px-3 py-2 text-right font-medium md:table-cell">{T.consistency}</th>
        <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">{T.date}</th>
      </tr>
    </thead>
  );
}

/** When there is no shared board: this device's own best ranked results. */
function DeviceBoard({ seconds, language, period, note }: { seconds: RankedSeconds; language: Language; period: BoardPeriod; note?: string }) {
  const T = useText(TEXT);
  const history = useStoredValue(getHistory, [] as HistoryEntry[]);
  const bests = localBests({ seconds, language, period }, history);
  return (
    <>
      <p className="mb-3 text-sm text-sub">{note ?? T.deviceOnly}</p>
      {bests.length === 0 ? (
        <EmptyState seconds={seconds} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <TableHead />
            <tbody>
              {bests.map((h, i) => (
                <Row
                  key={h.id}
                  row={{ rank: i + 1, name: getProfile().name || T.you, wpm: h.wpm, raw: h.rawWpm ?? h.wpm, accuracy: h.accuracy, consistency: h.consistency ?? 0, at: new Date(h.timestamp).toISOString(), mine: false }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function EmptyState({ seconds }: { seconds: RankedSeconds }) {
  const T = useText(TEXT);
  return (
    <div className="py-8 text-center">
      <p className="text-text">{T.empty}</p>
      <Link href="/" className="btn-primary mt-4">
        {T.take(seconds)}
      </Link>
    </div>
  );
}

export function LeaderboardPage({ board = speedLeaderboard() }: { board?: SpeedLeaderboard }) {
  const T = useText(TEXT);
  const [seconds, setSeconds] = useState<RankedSeconds>(60);
  const [language, setLanguage] = useState<Language>('amharic');
  const [period, setPeriod] = useState<BoardPeriod>('daily');
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [size, setSize] = useState(0);
  const [failed, setFailed] = useState<{ problem: ServiceProblem; code?: string; at: number; again: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [visible, setVisible] = useState(true);
  const [name, setName] = useState<string | null>(null);
  const online = useOnline();

  // Links from a result: /leaderboard?seconds=15&language=english
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = Number(params.get('seconds'));
    if ((RANKED_SECONDS as readonly number[]).includes(s)) setSeconds(s as RankedSeconds);
    const l = params.get('language');
    if (l === 'amharic' || l === 'english') setLanguage(l);
    setName(getProfile().name);
    setVisible(getOptions().leaderboardVisible);
  }, []);

  useEffect(() => {
    if (!board.available || !online) return;
    let cancelled = false;
    const again = attempt > 0;
    setRows(null);
    if (!again) setFailed(null);
    (async () => {
      const started = Date.now();
      try {
        const result = await board.board({ seconds, language, period }, 50);
        if (cancelled) return;
        setRows(result.rows);
        setSize(result.size);
        setFailed(null);
      } catch (error) {
        // A retry always shows that it tried, even when the answer comes back at once.
        if (again) await new Promise((r) => window.setTimeout(r, Math.max(0, 600 - (Date.now() - started))));
        if (cancelled) return;
        const code = (error as { code?: unknown })?.code;
        setFailed({ problem: classifyError(error), code: typeof code === 'string' ? code : undefined, at: Date.now(), again });
      } finally {
        if (!cancelled) setRetrying(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [board, seconds, language, period, online, attempt]);

  const retry = () => {
    setRetrying(true);
    setAttempt((n) => n + 1);
  };

  const top = rows?.filter((r) => r.rank <= 50) ?? [];
  const mine = rows?.find((r) => r.mine && r.rank > 50);

  return (
    <div className="page page-gutter">
      <PageHeader
        icon="trophy"
        titleKey="page.leaderboard"
        subtitleKey="page.leaderboardSub"
        vars={{ n: MIN_RANKED_ACCURACY }}
      />

      <div className="panel">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Tabs tabs={RANKED_SECONDS.map((s) => ({ id: String(s) as `${RankedSeconds}`, label: T.seconds(s) }))} value={String(seconds) as `${RankedSeconds}`} onChange={(id) => setSeconds(Number(id) as RankedSeconds)} label="Test length" />
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-bg/50 px-1 py-0.5 text-sm">
            <OptionGroup label="Period" options={['daily', 'alltime'] as const} value={period} onChange={setPeriod} format={(p) => (p === 'daily' ? T.today : T.alltime)} />
            <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
            <OptionGroup label="Language" options={['amharic', 'english'] as Language[]} value={language} onChange={setLanguage} format={(l) => languageLabel(l)} />
          </div>
        </div>

        {!board.available ? (
          <DeviceBoard seconds={seconds} language={language} period={period} />
        ) : !online ? (
          <p className="py-8 text-center text-sm text-sub">{T.offline}</p>
        ) : failed && failed.problem === 'not-set-up' ? (
          <>
            <DeviceBoard seconds={seconds} language={language} period={period} note={T.notReady} />
            {failed.code && <p className="mt-3 text-xs text-sub/80">{T.details}: {failed.code}</p>}
          </>
        ) : failed && !retrying ? (
          <div className="py-8 text-center text-sm" role="alert" data-testid="board-failed">
            <p className="text-text">{failed.problem === 'offline' ? T.failedOffline : T.failed}</p>
            {failed.again && <p className="mt-1 text-sub">{T.stillFailing(new Date(failed.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))}</p>}
            <button type="button" className="btn-secondary mt-3" onClick={retry}>
              {T.retry}
            </button>
            {failed.code && <p className="mt-3 text-xs text-sub/80">{T.details}: {failed.code}</p>}
          </div>
        ) : rows === null ? (
          <ol className="space-y-3 py-2" aria-label={retrying ? T.retrying : 'Loading'} aria-busy="true" data-testid="board-loading">
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i} className="h-5 animate-pulse rounded bg-sub-alt motion-reduce:animate-none" style={{ width: `${95 - i * 8}%` }} />
            ))}
          </ol>
        ) : top.length === 0 ? (
          <EmptyState seconds={seconds} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="speed-board">
              <TableHead />
              <tbody>
                {top.map((r) => (
                  <Row key={`${r.rank}-${r.name}-${r.at}`} row={r} />
                ))}
              </tbody>
              {mine && (
                <tfoot className="border-t-2 border-sub-alt">
                  <Row row={mine} />
                </tfoot>
              )}
            </table>
            <p className="mt-3 text-xs text-sub">
              {T.count(size)}{period === 'daily' ? T.todayUtc : ''}
            </p>
          </div>
        )}
      </div>

      {board.available && !visible && (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-sub" data-testid="board-hidden-note">
          {T.hiddenNote}
          <Link href="/settings#leaderboards" className="text-main underline-offset-4 hover:underline">
            {T.showMe}
          </Link>
        </p>
      )}

      {board.available && visible && name === '' && (
        <div className="panel mt-4 max-w-xl">
          <h2 className="mb-1 font-semibold text-text">{T.joinTitle}</h2>
          <p className="mb-3 text-sm text-sub">{T.joinHint}</p>
          <NameField onSaved={setName} />
        </div>
      )}
    </div>
  );
}
