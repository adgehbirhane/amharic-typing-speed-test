'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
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
import { LANGUAGE_LABELS } from '@/lib/typing/labels';
import type { HistoryEntry, Language } from '@/lib/typing/types';

const PERIOD_LABELS: Record<BoardPeriod, string> = { daily: 'የዛሬ', alltime: 'የምንጊዜም' };
const SECONDS_TABS = RANKED_SECONDS.map((s) => ({ id: String(s) as `${RankedSeconds}`, label: `${s} ሰከንድ` }));

function formatDate(iso: string | number): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function Row({ row }: { row: BoardRow }) {
  return (
    <tr className={`border-b border-sub-alt/60 last:border-0 ${row.mine ? 'bg-main/10' : ''}`} aria-current={row.mine ? 'true' : undefined}>
      <td className="px-3 py-2.5 tabular-nums text-sub">{row.rank <= 3 ? <span className="font-semibold text-main">{row.rank}</span> : row.rank}</td>
      <td className="max-w-[10rem] truncate px-3 py-2.5 text-text">
        {row.name}
        {row.mine && <span className="ml-1 text-xs text-main">(እርስዎ)</span>}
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
  return (
    <thead>
      <tr className="border-b border-sub-alt text-left text-xs text-sub">
        <th className="px-3 py-2 font-medium">#</th>
        <th className="px-3 py-2 font-medium">ስም</th>
        <th className="px-3 py-2 text-right font-medium">WPM</th>
        <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">ጥሬ</th>
        <th className="px-3 py-2 text-right font-medium">ትክክለኛነት</th>
        <th className="hidden px-3 py-2 text-right font-medium md:table-cell">ወጥነት</th>
        <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">ቀን</th>
      </tr>
    </thead>
  );
}

/** When there is no shared board: this device's own best ranked results. */
function DeviceBoard({ seconds, language, period }: { seconds: RankedSeconds; language: Language; period: BoardPeriod }) {
  const history = useStoredValue(getHistory, [] as HistoryEntry[]);
  const bests = localBests({ seconds, language, period }, history);
  return (
    <>
      <p className="mb-3 text-sm text-sub">የጋራ ሰንጠረዡ ገና አልተከፈተም። እስከዚያው የዚህ መሣሪያ ምርጥ ውጤቶች እነዚህ ናቸው።</p>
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
                  row={{ rank: i + 1, name: getProfile().name || 'እርስዎ', wpm: h.wpm, raw: h.rawWpm ?? h.wpm, accuracy: h.accuracy, consistency: h.consistency ?? 0, at: new Date(h.timestamp).toISOString(), mine: false }}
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
  return (
    <div className="py-8 text-center">
      <p className="text-text">እስካሁን ምንም ውጤት የለም። የመጀመሪያው ይሁኑ!</p>
      <Link href="/" className="btn-primary mt-4">
        የ{seconds} ሰከንድ ፈተና ውሰድ
      </Link>
    </div>
  );
}

export function LeaderboardPage({ board = speedLeaderboard() }: { board?: SpeedLeaderboard }) {
  const [seconds, setSeconds] = useState<RankedSeconds>(60);
  const [language, setLanguage] = useState<Language>('amharic');
  const [period, setPeriod] = useState<BoardPeriod>('daily');
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [size, setSize] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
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
  }, []);

  const load = useCallback(async () => {
    if (!board.available || !online) return;
    setRows(null);
    setFailed(false);
    try {
      const result = await board.board({ seconds, language, period }, 50);
      setRows(result.rows);
      setSize(result.size);
    } catch {
      setFailed(true);
    }
  }, [board, seconds, language, period, online]);

  useEffect(() => {
    void load();
  }, [load, attempt]);

  const top = rows?.filter((r) => r.rank <= 50) ?? [];
  const mine = rows?.find((r) => r.mine && r.rank > 50);

  return (
    <div className="page page-gutter">
      <PageHeader
        icon="trophy"
        title="የፍጥነት ሰንጠረዥ"
        subtitle={`የ15 እና የ60 ሰከንድ ፈተናዎች ምርጥ ውጤቶች። የሚቆጠሩት በመካከለኛ ክብደት፣ ቢያንስ በ${MIN_RANKED_ACCURACY}% ትክክለኛነት የተደረጉ ፈተናዎች ናቸው፤ የእያንዳንዱ ሰው ምርጥ ውጤት ብቻ ይታያል።`}
      />

      <div className="panel">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Tabs tabs={SECONDS_TABS} value={String(seconds) as `${RankedSeconds}`} onChange={(id) => setSeconds(Number(id) as RankedSeconds)} label="Test length" />
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-bg/50 px-1 py-0.5 text-sm">
            <OptionGroup label="Period" options={['daily', 'alltime'] as const} value={period} onChange={setPeriod} format={(p) => PERIOD_LABELS[p]} />
            <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
            <OptionGroup label="Language" options={['amharic', 'english'] as Language[]} value={language} onChange={setLanguage} format={(l) => LANGUAGE_LABELS[l]} />
          </div>
        </div>

        {!board.available ? (
          <DeviceBoard seconds={seconds} language={language} period={period} />
        ) : !online ? (
          <p className="py-8 text-center text-sm text-sub">ሰንጠረዡ ከኢንተርኔት ጋር ሲገናኙ ይታያል።</p>
        ) : failed ? (
          <p className="flex flex-wrap items-center justify-center gap-2 py-8 text-sm text-sub" role="alert">
            ሰንጠረዡን አሁን መጫን አልተቻለም።
            <button type="button" className="text-main underline-offset-4 hover:underline" onClick={() => setAttempt((n) => n + 1)}>
              እንደገና ሞክር
            </button>
          </p>
        ) : rows === null ? (
          <ol className="space-y-3 py-2" aria-label="Loading" data-testid="board-loading">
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
              {size} ተወዳዳሪዎች{period === 'daily' ? ' ዛሬ (በዓለም ሰዓት UTC)' : ''}
            </p>
          </div>
        )}
      </div>

      {board.available && name === '' && (
        <div className="panel mt-4 max-w-xl">
          <h2 className="mb-1 font-semibold text-text">በሰንጠረዡ ላይ ይታዩ</h2>
          <p className="mb-3 text-sm text-sub">ስም ሲያስገቡ የ15 እና የ60 ሰከንድ ውጤቶችዎ በራሳቸው ይገባሉ።</p>
          <NameField onSaved={setName} />
        </div>
      )}
    </div>
  );
}
