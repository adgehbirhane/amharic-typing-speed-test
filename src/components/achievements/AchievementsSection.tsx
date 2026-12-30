'use client';

import React from 'react';
import { Icon } from '@/components/icons/Icon';
import { useStoredValue } from '@/hooks/useStoredValue';
import { BADGES, earnedBadges, experience, levelInfo, readAchievementData, type LevelInfo } from '@/lib/achievements';

function readAll(): { level: LevelInfo; earned: string[] } {
  const data = readAchievementData();
  return { level: levelInfo(experience(data)), earned: [...earnedBadges(data)] };
}

/** Level with its progress bar, and every badge: earned in colour, the rest with what they need. */
export function AchievementsSection() {
  const { level, earned } = useStoredValue(readAll, { level: levelInfo(0), earned: [] });
  const have = new Set(earned);
  const pct = Math.round((level.into / level.span) * 100);
  return (
    <section id="achievements" className="scroll-mt-8 rounded-xl bg-sub-alt/40 p-4 sm:p-5" data-testid="achievements">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-main text-bg">
          <span className="text-[10px] leading-none">ደረጃ</span>
          <span className="text-2xl font-bold leading-none tabular-nums">{level.level}</span>
        </div>
        <div className="min-w-48 flex-1">
          <p className="font-semibold text-main">{level.title}</p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-bg/60" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to the next level">
            <div className="h-full rounded-full bg-main transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-xs text-sub tabular-nums">
            {level.into} / {level.span} ነጥብ ለደረጃ {level.level + 1} · በአጠቃላይ {level.xp} ነጥብ
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs text-sub">ነጥብ የሚገኘው በትክክል በተጻፈ እያንዳንዱ ቃል፣ በተጨረሰ ፈተና፣ በጨዋታ፣ በዕለታዊ ፈተና እና በተከፈተ የፊደል ቤተሰብ ነው።</p>

      <h3 className="mb-3 mt-5 font-semibold text-main">
        ባጆች <span className="text-sm font-normal text-sub tabular-nums">{have.size}/{BADGES.length}</span>
      </h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {BADGES.map((badge) => {
          const got = have.has(badge.id);
          return (
            <li
              key={badge.id}
              className={`icon-trigger flex items-start gap-2 rounded-lg p-2.5 ${got ? 'bg-main/10' : 'bg-bg/30 opacity-60'}`}
              title={badge.description}
              aria-label={`${badge.title}: ${got ? 'earned' : 'not yet'}`}
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${got ? 'bg-main/20 text-main' : 'bg-sub-alt text-sub'}`}>
                <Icon name={badge.icon} size={20} motion={got ? 'enter hover' : 'none'} />
              </span>
              <span className="min-w-0">
                <span className={`block text-sm font-medium ${got ? 'text-text' : 'text-sub'}`}>{badge.title}</span>
                <span className="block text-xs text-sub">{badge.description}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
