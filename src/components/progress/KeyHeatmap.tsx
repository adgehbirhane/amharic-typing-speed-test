'use client';

import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { fidelHeat, keyboardHeat, slowest, type HeatCell, type HeatMetric } from '@/lib/heatmap';
import type { CharStats } from '@/lib/storage';
import { LANGUAGE_LABELS } from '@/lib/typing/labels';
import type { Language } from '@/lib/typing/types';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    speed: 'ፍጥነት',
    accuracy: 'ትክክለኛነት',
    fidel: 'ፊደል',
    keyboard: 'ኪቦርድ',
    noData: (l: string) => `${l}: ገና በቂ መረጃ የለም`,
    avg: (l: string, s: string) => `${l}: በአማካይ ${s} ሰከንድ`,
    errors: (l: string, n: number) => `${l}: ${n}% ስህተት`,
    title: 'የሚያዘገዩዎት ፊደላት',
    hintSpeed: 'ቀይ የሆኑት ፊደላት ከተለመደው ፍጥነትዎ ይልቅ የሚያዘገዩዎት ናቸው።',
    hintAcc: 'ቀይ የሆኑት ፊደላት ብዙ ጊዜ የሚሳሳቱባቸው ናቸው።',
    empty: (lang: string) => `ገና በቂ መረጃ የለም። ጥቂት ፈተናዎችን በ${lang} ሲወስዱ ካርታው እዚህ ይሞላል።`,
    fast: 'ፈጣን',
    right: 'ትክክል',
    slow: 'ቀርፋፋ',
    wrong: 'ብዙ ስህተት',
    worst: 'ከሁሉም የሚያስቸግሩዎት:',
    practise: 'ተለማመዷቸው',
  },
  {
    speed: 'Speed',
    accuracy: 'Accuracy',
    fidel: 'Fidel',
    keyboard: 'Keyboard',
    noData: (l: string) => `${l}: not enough data yet`,
    avg: (l: string, s: string) => `${l}: ${s} s on average`,
    errors: (l: string, n: number) => `${l}: ${n}% mistakes`,
    title: 'Letters that slow you down',
    hintSpeed: 'Red letters are the ones that take you longer than your usual speed.',
    hintAcc: 'Red letters are the ones you get wrong most often.',
    empty: (lang: string) => `Not enough data yet. The map fills in after a few tests in ${lang}.`,
    fast: 'Fast',
    right: 'Right',
    slow: 'Slow',
    wrong: 'Many mistakes',
    worst: 'Hardest for you:',
    practise: 'Practise them',
  },
);


type View = 'fidel' | 'keyboard';


function cellStyle(cell: HeatCell): React.CSSProperties | undefined {
  if (cell.heat === null) return undefined;
  const pct = Math.round(15 + cell.heat * 70);
  return { backgroundColor: `color-mix(in srgb, var(--error-color) ${pct}%, var(--sub-alt-color))` };
}

function describe(cell: HeatCell, metric: HeatMetric, T: (typeof TEXT)['am']): string {
  if (cell.heat === null) return T.noData(cell.label);
  if (metric === 'speed') return T.avg(cell.label, (cell.ms! / 1000).toFixed(2));
  return T.errors(cell.label, Math.round(cell.errorRate! * 100));
}

function Cell({ cell, metric, className = '' }: { cell: HeatCell; metric: HeatMetric; className?: string }) {
  const T = useText(TEXT);
  const label = describe(cell, metric, T);
  return (
    <div
      role="gridcell"
      aria-label={label}
      title={label}
      className={`flex items-center justify-center rounded-md ${cell.heat === null ? 'bg-sub-alt/40 text-sub' : 'text-text'} ${className}`}
      style={cellStyle(cell)}
    >
      {cell.label}
    </div>
  );
}

/**
 * Which letters or keys slow the person down or trip them up, from their own past tests.
 * Speed compares each letter with their usual letter, so the map is personal.
 */
export function KeyHeatmap({ amharic, english }: { amharic: CharStats; english: CharStats }) {
  const T = useText(TEXT);
  const [metric, setMetric] = useState<HeatMetric>('speed');
  const [language, setLanguage] = useState<Language>('amharic');
  const [view, setView] = useState<View>('fidel');
  const activeView: View = language === 'english' ? 'keyboard' : view;
  const stats = language === 'amharic' ? amharic : english;

  const fidel = useMemo(() => fidelHeat(amharic, metric), [amharic, metric]);
  const keys = useMemo(() => keyboardHeat(stats, language, metric), [stats, language, metric]);
  const all = activeView === 'fidel' ? fidel.flatMap((r) => r.cells) : keys.flat();
  const worst = slowest(all);
  const hasData = all.some((c) => c.heat !== null);

  return (
    <section className="panel" data-testid="key-heatmap">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-text">{T.title}</h2>
          <p className="text-sm text-sub">{metric === 'speed' ? T.hintSpeed : T.hintAcc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-bg/50 px-1 py-0.5 text-sm">
          <OptionGroup label="Measure" options={['speed', 'accuracy'] as const} value={metric} onChange={setMetric} format={(m) => T[m]} />
          <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
          <OptionGroup label="Language" options={['amharic', 'english'] as Language[]} value={language} onChange={setLanguage} format={(l) => LANGUAGE_LABELS[l]} />
          {language === 'amharic' && (
            <>
              <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
              <OptionGroup label="View" options={['fidel', 'keyboard'] as const} value={view} onChange={setView} format={(v) => T[v]} />
            </>
          )}
        </div>
      </div>

      {!hasData ? (
        <p className="py-6 text-center text-sm text-sub">
          {T.empty(LANGUAGE_LABELS[language])}
        </p>
      ) : activeView === 'fidel' ? (
        <div className="overflow-x-auto">
          <div role="grid" aria-label="Letter map" className="amharic-text grid min-w-[22rem] grid-cols-7 gap-1 text-lg">
            {fidel.map((row) => (
              <div role="row" key={row.family} className="contents">
                {row.cells.map((cell) => (
                  <Cell key={cell.label} cell={cell} metric={metric} className="h-9" />
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div role="grid" aria-label="Keyboard map" className="mx-auto flex max-w-xl flex-col gap-1.5 font-mono">
          {keys.map((row, i) => (
            <div role="row" key={i} className="flex justify-center gap-1.5" style={{ paddingLeft: `${i * 4}%` }}>
              {row.map((cell) => (
                <Cell key={cell.label} cell={cell} metric={metric} className="aspect-square w-[9%] min-w-7 text-sm uppercase sm:text-base" />
              ))}
            </div>
          ))}
        </div>
      )}

      {hasData && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-sub" aria-hidden="true">
            <span>{metric === 'speed' ? T.fast : T.right}</span>
            <span
              className="h-2.5 w-28 rounded-full"
              style={{ background: 'linear-gradient(90deg, color-mix(in srgb, var(--error-color) 15%, var(--sub-alt-color)), color-mix(in srgb, var(--error-color) 85%, var(--sub-alt-color)))' }}
            />
            <span>{metric === 'speed' ? T.slow : T.wrong}</span>
          </div>
          {worst.length > 0 && (
            <p className="text-sm text-text">
              {T.worst} <span className="amharic-text font-semibold text-main">{worst.map((c) => c.label).join(' ')}</span>
              <Link href="/practice" className="ml-3 text-main underline-offset-4 hover:underline">
                {T.practise}
              </Link>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
