'use client';

import React from 'react';
import Link from 'next/link';
import { useStoredValue } from '@/hooks/useStoredValue';
import { experience, levelInfo, levelTitle, readAchievementData } from '@/lib/achievements';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    title: (n: number, t: string, left: number) => `ደረጃ ${n} · ${t} · ለቀጣዩ ደረጃ ${left} ነጥብ`,
    level: (n: number) => `ደረጃ ${n}`,
  },
  {
    loc: 'en',
    title: (n: number, t: string, left: number) => `Level ${n} · ${t} · ${left} points to the next level`,
    level: (n: number) => `Level ${n}`,
  },
);


function readLevel() {
  const data = readAchievementData();
  return data.history.length === 0 ? null : levelInfo(experience(data));
}

/** The person's level, shown in the header once they have taken a test. */
export function LevelPill() {
  const T = useText(TEXT);
  const level = useStoredValue(readLevel, null);
  if (!level) return null;
  const pct = Math.round((level.into / level.span) * 100);
  return (
    <Link
      href="/progress#achievements"
      className="config-button flex items-center gap-1.5 px-2"
      title={T.title(level.level, levelTitle(level, T.loc as 'am' | 'en'), level.span - level.into)}
      aria-label={`Level ${level.level}`}
    >
      <span className="relative flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-bg" style={{ background: `conic-gradient(var(--main-color) ${pct}%, var(--sub-alt-color) 0)` }}>
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-main">{level.level}</span>
      </span>
      <span className="hidden text-sm md:inline">{T.level(level.level)}</span>
    </Link>
  );
}
