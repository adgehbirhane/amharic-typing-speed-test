'use client';

import React from 'react';
import Link from 'next/link';
import { GAMES } from '@/lib/games/registry';
import { getGameBests, type GameBest } from '@/lib/storage';
import { useStoredValue } from '@/hooks/useStoredValue';
import { Icon } from '@/components/icons/Icon';

export function GamesHub() {
  const bests = useStoredValue(getGameBests, {} as Record<string, GameBest>);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold text-main">የመተየብ ጨዋታዎች</h1>
        <p className="mx-auto mt-2 max-w-xl text-sub">
          እየተጫወቱ ፍጥነትዎን እና ትክክለኛነትዎን ያሳድጉ። እያንዳንዱ ጨዋታ የተለየ ክህሎት ያለማምዳል።
        </p>
      </div>
      <Link
        href="/race"
        className="icon-trigger group mb-4 flex items-center gap-4 rounded-2xl border border-main/40 bg-main/5 p-5 transition-colors hover:border-main hover:bg-main/10"
        data-testid="live-race-link"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-main/10 text-main">
          <Icon name="swords" size={30} motion="enter hover" strokeWidth={1.75} />
        </span>
        <span className="flex-1">
          <span className="block text-lg font-semibold text-main">የቀጥታ ውድድር</span>
          <span className="block text-sm text-text">ከሌሎች ሰዎች ወይም ከጓደኞችዎ ጋር በቀጥታ ይወዳደሩ።</span>
        </span>
        <span className="font-medium text-main">ተወዳደር →</span>
      </Link>
      <div className="grid gap-4 sm:grid-cols-2">
        {GAMES.map((game) => {
          const best = bests[game.id];
          return (
            <Link
              key={game.id}
              href={`/games/${game.id}`}
              className="icon-trigger group flex flex-col rounded-2xl border border-sub-alt bg-sub-alt/30 p-5 transition-colors hover:border-main hover:bg-sub-alt/50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-main/10 text-main transition-colors group-hover:bg-main/20">
                  <Icon name={game.icon} size={30} motion="enter hover" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-main">{game.title}</h2>
                  <p className="text-xs text-sub">{game.englishTitle}</p>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-text">{game.description}</p>
              <p className="mt-3 text-xs text-sub">የሚያለማምደው: {game.skill}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-sub">
                  {best ? (
                    <>
                      ምርጥ: <span className="font-semibold text-main">{best.score}</span>
                      {game.id === 'car-race' ? ' WPM' : ''} · {best.plays} ጊዜ ተጫውተዋል
                    </>
                  ) : (
                    'ገና አልተጫወቱም'
                  )}
                </span>
                <span className="font-medium text-main">ተጫወት →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
