'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { clearAllData, getHistory } from '@/lib/storage';
import { useStoredValue } from '@/hooks/useStoredValue';
import { DIFFICULTY_LABELS, LANGUAGE_LABELS, MODE_LABELS } from '@/lib/typing/labels';
import type { HistoryEntry } from '@/lib/typing/types';

export function describeTest(entry: HistoryEntry): string {
  const parts: string[] = [];
  if (entry.mode) parts.push(MODE_LABELS[entry.mode]);
  if (entry.mode === 'time' && entry.length) parts.push(`${entry.length}ሰ`);
  if (entry.mode === 'words' && entry.length) parts.push(String(entry.length));
  if (entry.difficulty && entry.mode !== 'zen') parts.push(DIFFICULTY_LABELS[entry.difficulty]);
  if (entry.language) parts.push(LANGUAGE_LABELS[entry.language]);
  return parts.join(' · ') || '—';
}

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function Summary({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-sub-alt/40 p-5 text-center">
      <div className="text-3xl font-semibold tabular-nums text-main">{value}</div>
      <div className="mt-1 text-sm text-sub">{label}</div>
    </div>
  );
}

export function ResultsBoard() {
  const history = useStoredValue(getHistory, [] as HistoryEntry[]);

  const stats = useMemo(() => {
    if (history.length === 0) return null;
    const recent = history.slice(-10);
    return {
      best: [...history].sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy).slice(0, 10),
      bestWpm: Math.max(...history.map((h) => h.wpm)),
      bestAccuracy: Math.max(...history.map((h) => h.accuracy)),
      averageRecent: Math.round(recent.reduce((sum, h) => sum + h.wpm, 0) / recent.length),
      total: history.length,
      latest: [...history].reverse().slice(0, 10),
    };
  }, [history]);

  const handleClear = () => {
    if (window.confirm('ሁሉንም የፈተና ታሪክዎን መሰረዝ እርግጠኛ ነዎት? ይህ ሊመለስ አይችልም።')) clearAllData();
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold text-main">የእርስዎ ውጤቶች</h1>
        <p className="mt-2 text-sm text-sub">ውጤቶችዎ የሚቀመጡት በዚህ መሣሪያ ላይ ብቻ ነው።</p>
      </div>

      {!stats ? (
        <div className="rounded-xl bg-sub-alt/40 px-6 py-12 text-center">
          <h2 className="text-xl font-semibold text-text">ገና የፈተና ውጤት የለም</h2>
          <p className="mt-2 text-sub">ውጤትዎን እዚህ ለማየት የመጀመሪያ ፈተናዎን ያጠናቅቁ።</p>
          <Link href="/" className="btn-primary mt-6">
            ፈተና ጀምር
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Summary label="ምርጥ ፍጥነት (WPM)" value={stats.bestWpm} />
            <Summary label="የመጨረሻ 10 አማካይ" value={stats.averageRecent} />
            <Summary label="ምርጥ ትክክለኛነት" value={`${Math.round(stats.bestAccuracy)}%`} />
            <Summary label="የተጠናቀቁ ፈተናዎች" value={stats.total} />
          </div>

          <ResultTable title="ምርጥ 10 ውጤቶች" entries={stats.best} ranked />
          <ResultTable title="የቅርብ ጊዜ ፈተናዎች" entries={stats.latest} />

          <div className="flex justify-center">
            <button type="button" onClick={handleClear} className="config-button text-error">
              ታሪክ አጽዳ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ResultTable({ title, entries, ranked = false }: { title: string; entries: HistoryEntry[]; ranked?: boolean }) {
  return (
    <section className="rounded-xl bg-sub-alt/40 p-4 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-main">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-sub-alt text-left text-sub">
              {ranked && <th className="px-3 py-2 font-medium">#</th>}
              <th className="px-3 py-2 font-medium">WPM</th>
              <th className="px-3 py-2 font-medium">ትክክለኛነት</th>
              <th className="px-3 py-2 font-medium">ፈተና</th>
              <th className="px-3 py-2 font-medium">ቀን</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr key={entry.id} className="border-b border-sub-alt/60 last:border-0">
                {ranked && <td className="px-3 py-2 text-sub">{index === 0 ? '🏆' : index + 1}</td>}
                <td className="px-3 py-2 font-semibold tabular-nums text-main">{entry.wpm}</td>
                <td className="px-3 py-2 tabular-nums text-text">{Math.round(entry.accuracy)}%</td>
                <td className="px-3 py-2 text-sub">{describeTest(entry)}</td>
                <td className="px-3 py-2 text-sub">{formatDate(entry.timestamp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
