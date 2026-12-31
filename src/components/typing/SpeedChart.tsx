'use client';

import React, { useMemo } from 'react';
import type { SpeedSample } from '@/lib/typing/types';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    wpm: 'ቃላት በደቂቃ',
    raw: 'ጥሬ ፍጥነት',
    errors: 'ስህተት',
  },
  {
    wpm: 'WPM',
    raw: 'Raw',
    errors: 'Errors',
  },
);


interface SpeedChartProps {
  samples: SpeedSample[];
  /** Accessible summary of the chart. */
  label: string;
}

const WIDTH = 600;
const HEIGHT = 160;
const PAD = { top: 10, right: 8, bottom: 22, left: 34 };

/** WPM (average so far) and raw speed (each second) over the test, with error marks. */
export function SpeedChart({ samples, label }: SpeedChartProps) {
  const T = useText(TEXT);
  const chart = useMemo(() => {
    if (samples.length < 2) return null;
    const maxValue = Math.max(10, ...samples.map((s) => Math.max(s.wpm, s.raw)));
    const yMax = Math.ceil(maxValue / 10) * 10;
    const lastSecond = samples[samples.length - 1].second;
    const x = (second: number) => PAD.left + ((second - 1) / Math.max(1, lastSecond - 1)) * (WIDTH - PAD.left - PAD.right);
    const y = (value: number) => PAD.top + (1 - value / yMax) * (HEIGHT - PAD.top - PAD.bottom);
    const path = (key: 'wpm' | 'raw') =>
      samples.map((s, i) => `${i === 0 ? 'M' : 'L'}${x(s.second).toFixed(1)},${y(s[key]).toFixed(1)}`).join(' ');
    const ticks = [0, yMax / 2, yMax];
    const step = Math.max(1, Math.ceil(lastSecond / 6));
    const xTicks = samples.filter((s) => s.second === 1 || s.second % step === 0 || s.second === lastSecond);
    return { x, y, wpmPath: path('wpm'), rawPath: path('raw'), ticks, xTicks };
  }, [samples]);

  if (!chart) return null;

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label={label}>
        {chart.ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={chart.y(t)} y2={chart.y(t)} className="stroke-sub-alt" strokeWidth={1} />
            <text x={PAD.left - 6} y={chart.y(t) + 4} textAnchor="end" className="fill-sub text-[11px]">
              {Math.round(t)}
            </text>
          </g>
        ))}
        {chart.xTicks.map((s) => (
          <text key={s.second} x={chart.x(s.second)} y={HEIGHT - 6} textAnchor="middle" className="fill-sub text-[11px]">
            {s.second}
          </text>
        ))}
        <path d={chart.rawPath} fill="none" className="stroke-sub" strokeWidth={1.5} strokeLinejoin="round" />
        <path d={chart.wpmPath} fill="none" className="stroke-main" strokeWidth={2.5} strokeLinejoin="round" />
        {samples
          .filter((s) => s.errors > 0)
          .map((s) => (
            <g key={`e${s.second}`}>
              <title>{`${s.second}s: ${s.errors}`}</title>
              <circle cx={chart.x(s.second)} cy={chart.y(s.raw)} r={3.5} className="fill-error" />
            </g>
          ))}
      </svg>
      <figcaption className="mt-1 flex justify-center gap-4 text-xs text-sub">
        <span className="flex items-center gap-1">
          <span className="inline-block h-0.5 w-4 bg-main" /> {T.wpm}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-0.5 w-4 bg-sub" /> {T.raw}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-error" /> {T.errors}
        </span>
      </figcaption>
    </figure>
  );
}
