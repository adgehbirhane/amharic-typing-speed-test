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
  MIN_RANKED_WPM,
  RANKED_DIFFICULTIES,
  RANKED_SECONDS,
  speedLeaderboard,
  type BoardPeriod,
  type BoardRow,
  type RankedDifficulty,
  type RankedSeconds,
  type SpeedLeaderboard,
} from '@/lib/speedLeaderboard';
import { Icon } from '@/components/icons/Icon';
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
    joinHint: 'ስም ሲያስገቡ የ15፣ የ30 እና የ60 ሰከንድ ውጤቶችዎ በራሳቸው ይገባሉ።',
    medium: 'መካከለኛ',
    hard: 'ከባድ',
    seeMore: 'ተጨማሪ ይመልከቱ (እስከ 20)',
    seeLess: 'ያነሰ አሳይ',
    rulesTitle: 'በሰንጠረዡ ላይ የሚገቡት',
    rule1: `በጊዜ የሚለኩ የ15፣ የ30 ወይም የ60 ሰከንድ ፈተናዎች፣ በአጠቃላይ ጽሑፎች፣ በመካከለኛ ወይም በከባድ ክብደት።`,
    rule2: (acc: number, am: number, en: number) => `ትክክለኛነት ከ${acc}% በላይ፣ ፍጥነት በአማርኛ ከ${am} WPM፣ በእንግሊዝኛ ከ${en} WPM በላይ።`,
    rule3: 'በሰንጠረዡ ላይ የሚታይ ስም ያለው ሰው፤ በGoogle ሲገቡ ስምዎና ፎቶዎ በራሳቸው ይገባሉ።',
    rule4: 'ለእያንዳንዱ ቋንቋ፣ ርዝመት እና ክብደት የእያንዳንዱ ሰው ምርጥ ውጤት አንድ ጊዜ ብቻ ይታያል።',
    champion: 'የምንጊዜም ምርጥ ተፃፊ',
    championOf: (lang: string) => `${lang}፣ 60 ሰከንድ፣ መካከለኛ`,
    noChampion: 'እስካሁን ማንም የለም። የመጀመሪያው ይሁኑ!',
    since: (d: string) => `ከ${d} ጀምሮ`,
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
    joinHint: 'Add a name and your 15, 30 and 60 second results are entered for you.',
    medium: 'Medium',
    hard: 'Hard',
    seeMore: 'See more (top 20)',
    seeLess: 'Show less',
    rulesTitle: 'Who is listed',
    rule1: 'Timed 15, 30 or 60 second tests on the general texts, at medium or hard difficulty.',
    rule2: (acc: number, am: number, en: number) => `Over ${acc}% accuracy, and over ${am} WPM in Amharic or ${en} WPM in English.`,
    rule3: 'Anyone with a leaderboard name. Signing in with Google fills in your name and photo.',
    rule4: 'Each person shows once, with their best result for that language, length and difficulty.',
    champion: 'All-time best typist',
    championOf: (lang: string) => `${lang}, 60 seconds, medium`,
    noChampion: 'No one yet. Be the first!',
    since: (d: string) => `set on ${d}`,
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
function DeviceBoard({
  seconds,
  language,
  period,
  difficulty,
  note,
}: {
  seconds: RankedSeconds;
  language: Language;
  period: BoardPeriod;
  difficulty: RankedDifficulty;
  note?: string;
}) {
  const T = useText(TEXT);
  const history = useStoredValue(getHistory, [] as HistoryEntry[]);
  const bests = localBests({ seconds, language, period, difficulty }, history);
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

/** How many places show before See more, and how many See more shows. */
export const BOARD_PREVIEW = 5;
export const BOARD_FULL = 20;

/** The all-time best typist: first place on the Amharic or English 60 second medium board. */
function Champion({
  board,
  language,
  online,
  shared,
}: {
  board: SpeedLeaderboard;
  language: Language;
  online: boolean;
  /** The board below, when it already shows the 60 second medium all-time board: no second request then. */
  shared?: BoardRow[] | null;
}) {
  const T = useText(TEXT);
  const [fetched, setFetched] = useState<BoardRow | null | undefined>(undefined);
  const reuse = shared !== undefined;
  useEffect(() => {
    if (!board.available || !online || reuse) return;
    let cancelled = false;
    setFetched(undefined);
    board
      .board({ language, seconds: 60, period: 'alltime', difficulty: 'medium' }, 1)
      .then(({ rows }) => !cancelled && setFetched(rows.find((r) => r.rank === 1) ?? null))
      // The board below reports any failure; the spotlight simply stays away.
      .catch(() => !cancelled && setFetched(undefined));
    return () => {
      cancelled = true;
    };
  }, [board, language, online, reuse]);
  const champion = reuse ? (shared === null ? undefined : (shared.find((r) => r.rank === 1) ?? null)) : fetched;
  if (!board.available || !online || champion === undefined) return null;
  return (
    <section className="leaderboard-champion mb-4" aria-label={T.champion} data-testid="board-champion">
      <div className="flex items-center gap-4">
        <span className="relative shrink-0">
          {champion?.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={champion.avatar} alt="" width={56} height={56} referrerPolicy="no-referrer" className="h-14 w-14 rounded-full object-cover ring-2 ring-main" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-main/15 text-xl font-semibold uppercase text-main ring-2 ring-main" aria-hidden="true">
              {champion?.name.trim()[0] ?? '?'}
            </span>
          )}
          <span className="absolute -bottom-1 -right-1 rounded-full bg-bg p-0.5 text-main">
            <Icon name="trophy" size={18} motion="loop" />
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-main">{T.champion}</p>
          {champion ? (
            <>
              <p className="truncate text-lg font-semibold text-text">
                {champion.name}
                {champion.mine && <span className="ml-2 text-sm font-normal text-main">({T.you})</span>}
              </p>
              <p className="text-xs text-sub">
                {T.championOf(languageLabel(language))} · {T.since(formatDate(champion.at))}
              </p>
            </>
          ) : (
            <p className="text-sm text-sub">{T.noChampion}</p>
          )}
        </div>
        {champion && (
          <div className="flex shrink-0 gap-5 text-right">
            <div>
              <p className="text-2xl font-bold tabular-nums leading-none text-main">{champion.wpm}</p>
              <p className="mt-1 text-xs text-sub">WPM</p>
            </div>
            <div className="hidden sm:block">
              <p className="text-2xl font-bold tabular-nums leading-none text-text">{champion.accuracy.toFixed(1)}%</p>
              <p className="mt-1 text-xs text-sub">{T.accuracy}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** The short rules under the board. */
function Rules() {
  const T = useText(TEXT);
  return (
    <section id="rules" className="mt-4 scroll-mt-24 rounded-xl border border-sub-alt px-4 py-3 text-sm" data-testid="board-rules">
      <h2 className="mb-1.5 flex items-center gap-2 font-semibold text-text">
        <Icon name="shield" size={16} motion="none" className="text-main" />
        {T.rulesTitle}
      </h2>
      <ul className="space-y-1 text-sub">
        {[T.rule1, T.rule2(MIN_RANKED_ACCURACY, MIN_RANKED_WPM.amharic, MIN_RANKED_WPM.english), T.rule3, T.rule4].map((line) => (
          <li key={line} className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-sub" aria-hidden="true" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LeaderboardPage({ board = speedLeaderboard() }: { board?: SpeedLeaderboard }) {
  const T = useText(TEXT);
  // The view most people want first: Amharic, all time, 60 seconds, medium.
  const [seconds, setSeconds] = useState<RankedSeconds>(60);
  const [language, setLanguage] = useState<Language>('amharic');
  const [period, setPeriod] = useState<BoardPeriod>('alltime');
  const [difficulty, setDifficulty] = useState<RankedDifficulty>('medium');
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [size, setSize] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState<{ problem: ServiceProblem; code?: string; at: number; again: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [visible, setVisible] = useState(true);
  const [name, setName] = useState<string | null>(null);
  const online = useOnline();

  // Links from a result: /leaderboard?seconds=15&language=english&difficulty=hard&period=daily
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = Number(params.get('seconds'));
    if ((RANKED_SECONDS as readonly number[]).includes(s)) setSeconds(s as RankedSeconds);
    const l = params.get('language');
    if (l === 'amharic' || l === 'english') setLanguage(l);
    const d = params.get('difficulty');
    if ((RANKED_DIFFICULTIES as readonly string[]).includes(d ?? '')) setDifficulty(d as RankedDifficulty);
    const p = params.get('period');
    if (p === 'daily' || p === 'alltime') setPeriod(p);
    setName(getProfile().name);
    setVisible(getOptions().leaderboardVisible);
  }, []);

  useEffect(() => {
    if (!board.available || !online) return;
    let cancelled = false;
    const again = attempt > 0;
    setRows(null);
    setExpanded(false);
    if (!again) setFailed(null);
    (async () => {
      const started = Date.now();
      try {
        const result = await board.board({ seconds, language, period, difficulty }, BOARD_FULL);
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
  }, [board, seconds, language, period, difficulty, online, attempt]);

  const retry = () => {
    setRetrying(true);
    setAttempt((n) => n + 1);
  };

  const topAll = rows?.filter((r) => r.rank <= BOARD_FULL) ?? [];
  const shown = expanded ? topAll : topAll.filter((r) => r.rank <= BOARD_PREVIEW);
  const hiddenCount = topAll.length - shown.length;
  // Your own place, when it is further down than the rows on show.
  const mine = rows?.find((r) => r.mine && !shown.includes(r));

  return (
    <div className="page page-gutter">
      <PageHeader icon="trophy" titleKey="page.leaderboard" subtitleKey="page.leaderboardSub" />

      <Champion
        board={board}
        language={language}
        online={online}
        shared={seconds === 60 && period === 'alltime' && difficulty === 'medium' ? (failed ? null : rows) : undefined}
      />

      <div className="panel">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <Tabs tabs={RANKED_SECONDS.map((s) => ({ id: String(s) as `${RankedSeconds}`, label: T.seconds(s) }))} value={String(seconds) as `${RankedSeconds}`} onChange={(id) => setSeconds(Number(id) as RankedSeconds)} label="Test length" />
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-bg/50 px-1 py-0.5 text-sm">
            <OptionGroup label="Period" options={['alltime', 'daily'] as const} value={period} onChange={setPeriod} format={(p) => (p === 'daily' ? T.today : T.alltime)} />
            <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
            <OptionGroup label="Language" options={['amharic', 'english'] as Language[]} value={language} onChange={setLanguage} format={(l) => languageLabel(l)} />
            <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
            <OptionGroup label="Difficulty" options={RANKED_DIFFICULTIES} value={difficulty} onChange={setDifficulty} format={(d) => T[d]} />
          </div>
        </div>

        {!board.available ? (
          <DeviceBoard seconds={seconds} language={language} period={period} difficulty={difficulty} />
        ) : !online ? (
          <p className="py-8 text-center text-sm text-sub">{T.offline}</p>
        ) : failed && failed.problem === 'not-set-up' ? (
          <>
            <DeviceBoard seconds={seconds} language={language} period={period} difficulty={difficulty} note={T.notReady} />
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
        ) : topAll.length === 0 ? (
          <EmptyState seconds={seconds} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="speed-board">
              <TableHead />
              <tbody>
                {shown.map((r) => (
                  <Row key={`${r.rank}-${r.name}-${r.at}`} row={r} />
                ))}
              </tbody>
              {mine && (
                <tfoot className="border-t-2 border-sub-alt">
                  <Row row={mine} />
                </tfoot>
              )}
            </table>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-sub">
                {T.count(size)}
                {period === 'daily' ? T.todayUtc : ''}
              </p>
              {(hiddenCount > 0 || expanded) && topAll.length > BOARD_PREVIEW && (
                <button type="button" className="btn-secondary text-sm" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)} data-testid="board-more">
                  {expanded ? T.seeLess : T.seeMore}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <Rules />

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
