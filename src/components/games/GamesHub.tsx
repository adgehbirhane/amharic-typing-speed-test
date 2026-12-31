'use client';

import React from 'react';
import Link from 'next/link';
import { GAMES, gameText } from '@/lib/games/registry';
import { getGameBests, type GameBest } from '@/lib/storage';
import { useStoredValue } from '@/hooks/useStoredValue';
import { Icon } from '@/components/icons/Icon';
import { PageHeader } from '@/components/layout/PageHeader';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    live: 'የቀጥታ ውድድር',
    liveText: 'ከሌሎች ሰዎች ወይም ከጓደኞችዎ ጋር በቀጥታ ይወዳደሩ።',
    race: 'ተወዳደር →',
    trains: 'የሚያለማምደው:',
    best: 'ምርጥ:',
    plays: (n: number) => `${n} ጊዜ ተጫውተዋል`,
    never: 'ገና አልተጫወቱም',
    play: 'ተጫወት →',
    featured: 'አዲስ · በ3D',
    start: 'ጉዞውን ጀምር →',
  },
  {
    loc: 'en',
    live: 'Live race',
    liveText: 'Race other people or your friends live.',
    race: 'Race →',
    trains: 'Trains:',
    best: 'Best:',
    plays: (n: number) => `played ${n} times`,
    never: 'Not played yet',
    play: 'Play →',
    featured: 'New · in 3D',
    start: 'Start the journey →',
  },
);


export function GamesHub() {
  const T = useText(TEXT);
  const bests = useStoredValue(getGameBests, {} as Record<string, GameBest>);
  // The newest, richest game leads the page; the others follow in the order of the list.
  const featured = GAMES.find((g) => g.badge);
  const rest = GAMES.filter((g) => g !== featured);

  return (
    <div className="page page-gutter">
      <PageHeader icon="car" titleKey="page.games" subtitleKey="page.gamesSub" />
      {featured && (
        <Link
          href={`/games/${featured.id}`}
          className="icon-trigger group relative mb-4 flex flex-col gap-4 overflow-hidden rounded-2xl border border-main/50 bg-gradient-to-br from-main/15 via-main/5 to-transparent p-5 transition-colors hover:border-main sm:flex-row sm:items-center sm:p-6"
          data-testid="featured-game"
        >
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-main/15 text-main sm:h-20 sm:w-20">
            <Icon name={featured.icon} size={40} motion="enter hover" strokeWidth={1.5} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-main">{T.featured}</span>
            <span className="mt-1 block text-xl font-semibold text-text sm:text-2xl">{gameText(featured, T.loc as 'am' | 'en').title}</span>
            {T.loc === 'am' && <span className="block text-xs text-sub">{featured.englishTitle}</span>}
            <span className="mt-2 block max-w-2xl text-sm text-text">{gameText(featured, T.loc as 'am' | 'en').description}</span>
            <span className="mt-2 block text-xs text-sub">
              {bests[featured.id] ? (
                <>
                  {T.best} <span className="font-semibold text-main">{bests[featured.id].score}</span> · {T.plays(bests[featured.id].plays)}
                </>
              ) : (
                T.never
              )}
            </span>
          </span>
          <span className="btn-primary shrink-0 self-start sm:self-center">{T.start}</span>
        </Link>
      )}
      <Link
        href="/games/live-race"
        className="icon-trigger group mb-4 flex items-center gap-4 rounded-2xl border border-main/40 bg-main/5 p-5 transition-colors hover:border-main hover:bg-main/10"
        data-testid="live-race-link"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-main/10 text-main">
          <Icon name="swords" size={30} motion="enter hover" strokeWidth={1.75} />
        </span>
        <span className="flex-1">
          <span className="block text-lg font-semibold text-main">{T.live}</span>
          <span className="block text-sm text-text">{T.liveText}</span>
        </span>
        <span className="font-medium text-main">{T.race}</span>
      </Link>
      <div className="grid gap-4 sm:grid-cols-2">
        {rest.map((game) => {
          const best = bests[game.id];
          const text = gameText(game, T.loc as 'am' | 'en');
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
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-main">
                    {text.title}
                    {game.badge && (
                      <span className="rounded-md border border-main/50 px-1.5 py-px text-[0.65rem] font-semibold uppercase tracking-wider text-main" aria-label={`${game.badge} game`}>
                        {game.badge}
                      </span>
                    )}
                  </h2>
                  {T.loc === 'am' && <p className="text-xs text-sub">{game.englishTitle}</p>}
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-text">{text.description}</p>
              <p className="mt-3 text-xs text-sub">{T.trains} {text.skill}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-sub">
                  {best ? (
                    <>
                      {T.best} <span className="font-semibold text-main">{best.score}</span>
                      {game.id === 'car-race' ? ' WPM' : ''} · {T.plays(best.plays)}
                    </>
                  ) : (
                    T.never
                  )}
                </span>
                <span className="font-medium text-main">{T.play}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
