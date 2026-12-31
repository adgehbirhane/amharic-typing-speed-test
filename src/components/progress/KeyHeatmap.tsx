'use client';

import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { fidelHeat, keyboardHeat, slowest, type HeatCell, type HeatMetric } from '@/lib/heatmap';
import type { CharStats } from '@/lib/storage';
import { LANGUAGE_LABELS } from '@/lib/typing/labels';
import type { Language } from '@/lib/typing/types';

type View = 'fidel' | 'keyboard';

const METRIC_LABELS: Record<HeatMetric, string> = { speed: 'ፍጥነት', accuracy: 'ትክክለኛነት' };
const VIEW_LABELS: Record<View, string> = { fidel: 'ፊደል', keyboard: 'ኪቦርድ' };

function cellStyle(cell: HeatCell): React.CSSProperties | undefined {
  if (cell.heat === null) return undefined;
  const pct = Math.round(15 + cell.heat * 70);
  return { backgroundColor: `color-mix(in srgb, var(--error-color) ${pct}%, var(--sub-alt-color))` };
}

function describe(cell: HeatCell, metric: HeatMetric): string {
  if (cell.heat === null) return `${cell.label}: ገና በቂ መረጃ የለም`;
  if (metric === 'speed') return `${cell.label}: በአማካይ ${(cell.ms! / 1000).toFixed(2)} ሰከንድ`;
  return `${cell.label}: ${Math.round(cell.errorRate! * 100)}% ስህተት`;
}

function Cell({ cell, metric, className = '' }: { cell: HeatCell; metric: HeatMetric; className?: string }) {
  const label = describe(cell, metric);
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
          <h2 className="font-semibold text-text">የሚያዘገዩዎት ፊደላት</h2>
          <p className="text-sm text-sub">ቀይ የሆኑት ፊደላት {metric === 'speed' ? 'ከተለመደው ፍጥነትዎ ይልቅ የሚያዘገዩዎት' : 'ብዙ ጊዜ የሚሳሳቱባቸው'} ናቸው።</p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-bg/50 px-1 py-0.5 text-sm">
          <OptionGroup label="Measure" options={['speed', 'accuracy'] as const} value={metric} onChange={setMetric} format={(m) => METRIC_LABELS[m]} />
          <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
          <OptionGroup label="Language" options={['amharic', 'english'] as Language[]} value={language} onChange={setLanguage} format={(l) => LANGUAGE_LABELS[l]} />
          {language === 'amharic' && (
            <>
              <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
              <OptionGroup label="View" options={['fidel', 'keyboard'] as const} value={view} onChange={setView} format={(v) => VIEW_LABELS[v]} />
            </>
          )}
        </div>
      </div>

      {!hasData ? (
        <p className="py-6 text-center text-sm text-sub">
          ገና በቂ መረጃ የለም። ጥቂት ፈተናዎችን በ{LANGUAGE_LABELS[language]} ሲወስዱ ካርታው እዚህ ይሞላል።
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
            <span>{metric === 'speed' ? 'ፈጣን' : 'ትክክል'}</span>
            <span
              className="h-2.5 w-28 rounded-full"
              style={{ background: 'linear-gradient(90deg, color-mix(in srgb, var(--error-color) 15%, var(--sub-alt-color)), color-mix(in srgb, var(--error-color) 85%, var(--sub-alt-color)))' }}
            />
            <span>{metric === 'speed' ? 'ቀርፋፋ' : 'ብዙ ስህተት'}</span>
          </div>
          {worst.length > 0 && (
            <p className="text-sm text-text">
              ከሁሉም የሚያስቸግሩዎት: <span className="amharic-text font-semibold text-main">{worst.map((c) => c.label).join(' ')}</span>
              <Link href="/practice" className="ml-3 text-main underline-offset-4 hover:underline">
                ተለማመዷቸው
              </Link>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
