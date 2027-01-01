'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Trophy, Users } from 'lucide-react';
import { GAMES, gameText, type GameId } from '@/lib/games/registry';
import { getGameBests, type GameBest } from '@/lib/storage';
import { getLevels, type LevelStore } from '@/lib/games/levels';
import { getJourneyProgress, HERITAGE_SITES } from '@/lib/games/heritage';
import { useStoredValue } from '@/hooks/useStoredValue';
import { Icon } from '@/components/icons/Icon';
import { PageHeader } from '@/components/layout/PageHeader';
import { GameCover } from './GameCover';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    featured: 'አዲስ · በ3D',
    start: 'ጉዞውን ጀምር',
    resume: 'ጉዞውን ቀጥል',
    stamps: (n: number, total: number) => `${n}/${total} ቦታዎች ተጎብኝተዋል`,
    solo: 'ብቻዎን የሚጫወቱ',
    together: 'ከሌሎች ጋር',
    live: 'የቀጥታ ውድድር',
    liveText: 'ከሌሎች ሰዎች ወይም ከጓደኞችዎ ጋር በቀጥታ ይወዳደሩ። የግል ክፍል ከፍተው ሊንኩን ያጋሩ።',
    race: 'ተወዳደር',
    trains: 'የሚያለማምደው',
    best: 'ምርጥ',
    plays: (n: number) => `${n} ጊዜ`,
    level: (n: number) => `ደረጃ ${n}`,
    never: 'ገና አልተጫወቱም',
    play: 'ተጫወት',
    wpm: 'WPM',
    points: 'ነጥብ',
    mode: (id: GameId) =>
      (({
        'heritage-journey': '8 ቦታዎች',
        'car-race': 'ከ3 ተወዳዳሪዎች ጋር',
        'typing-defense': 'እየበረቱ የሚመጡ ማዕበሎች',
        'word-rain': '5 ዕድሎች',
        'balloon-pop': '60 ሰከንድ',
      }) as Record<GameId, string>)[id],
  },
  {
    loc: 'en',
    featured: 'New · in 3D',
    start: 'Start the journey',
    resume: 'Continue the journey',
    stamps: (n: number, total: number) => `${n} of ${total} places visited`,
    solo: 'Play solo',
    together: 'Play with others',
    live: 'Live race',
    liveText: 'Race other people or your friends live. Open a private room and share the link.',
    race: 'Race',
    trains: 'Trains',
    best: 'Best',
    plays: (n: number) => `${n} ${n === 1 ? 'play' : 'plays'}`,
    level: (n: number) => `level ${n}`,
    never: 'Not played yet',
    play: 'Play',
    wpm: 'WPM',
    points: 'points',
    mode: (id: GameId) =>
      (({
        'heritage-journey': '8 places',
        'car-race': 'Against 3 rivals',
        'typing-defense': 'Waves that keep growing',
        'word-rain': '5 lives',
        'balloon-pop': '60 seconds',
      }) as Record<GameId, string>)[id],
  },
);

function visitedPlaces(): number {
  const progress = getJourneyProgress();
  return HERITAGE_SITES.filter((s) => (progress[s.id]?.stars ?? 0) > 0).length;
}

/** The highest level open in a game, across its difficulties. */
export function topLevel(levels: LevelStore, game: string): number {
  return Object.entries(levels).reduce((top, [key, ladder]) => (key.startsWith(`${game}:`) ? Math.max(top, ladder.unlocked) : top), 1);
}

function BestLine({ best, unit, level, T }: { best?: GameBest; unit: string; level: number; T: (typeof TEXT)['en'] }) {
  if (!best) return <span className="text-sub">{T.never}</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-sub">
      <Trophy size={14} aria-hidden="true" className="shrink-0 text-main" />
      <span className="truncate">
        {T.best} <span className="font-semibold tabular-nums text-text">{best.score}</span> {unit} · {level > 1 ? `${T.level(level)} · ` : ''}
        {T.plays(best.plays)}
      </span>
    </span>
  );
}

export function GamesHub() {
  const T = useText(TEXT);
  const loc = T.loc as 'am' | 'en';
  const bests = useStoredValue(getGameBests, {} as Record<string, GameBest>);
  const visited = useStoredValue(visitedPlaces, 0);
  const levels = useStoredValue(getLevels, {} as LevelStore);
  // The newest, richest game leads the page; the others follow in the order of the list.
  const featured = GAMES.find((g) => g.badge);
  const rest = GAMES.filter((g) => g !== featured);

  return (
    <div className="page page-gutter">
      <PageHeader icon="car" titleKey="page.games" subtitleKey="page.gamesSub" />

      {featured && (
        <Link href={`/games/${featured.id}`} className="game-card group mb-8 grid overflow-hidden md:grid-cols-[1.1fr_1fr]" data-testid="featured-game">
          <div className="order-2 flex flex-col p-5 sm:p-7 md:order-1">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-main">
              <span className="h-1.5 w-1.5 rounded-full bg-main" aria-hidden="true" />
              {T.featured}
            </span>
            <h2 className="mt-2 text-2xl font-semibold text-text sm:text-3xl">{gameText(featured, loc).title}</h2>
            {loc === 'am' && <p className="text-sm text-sub">{featured.englishTitle}</p>}
            <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-text">{gameText(featured, loc).description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="game-chip">{T.mode(featured.id)}</span>
              <span className="game-chip">{gameText(featured, loc).skill}</span>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-auto md:pt-6">
              <span className="btn-primary">
                {visited > 0 ? T.resume : T.start}
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </span>
              <span className="text-sm text-sub">
                {visited > 0 ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="flex gap-0.5" aria-hidden="true">
                      {HERITAGE_SITES.map((s, i) => (
                        <span key={s.id} className={`h-1.5 w-3 rounded-full ${i < visited ? 'bg-main' : 'bg-sub-alt'}`} />
                      ))}
                    </span>
                    {T.stamps(visited, HERITAGE_SITES.length)}
                  </span>
                ) : (
                  T.never
                )}
              </span>
            </div>
          </div>
          <div className="relative order-1 min-h-[9rem] md:order-2 md:min-h-full">
            <GameCover id={featured.id} className="absolute inset-0 h-full w-full" />
            <span className="absolute right-4 top-4 rounded-md border border-main/50 bg-bg/70 px-2 py-0.5 text-xs font-semibold tracking-wider text-main backdrop-blur-sm">
              {featured.badge}
            </span>
          </div>
        </Link>
      )}

      <section aria-labelledby="games-solo" className="mb-8">
        <h2 id="games-solo" className="mb-3 text-lg font-semibold text-text">
          {T.solo}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rest.map((game) => {
            const text = gameText(game, loc);
            return (
              <li key={game.id} className="flex">
                <Link href={`/games/${game.id}`} className="game-card group flex w-full flex-col overflow-hidden">
                  <div className="relative h-28 shrink-0 border-b border-sub-alt">
                    <GameCover id={game.id} className="absolute inset-0 h-full w-full" />
                    <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-bg/85 text-main shadow-sm backdrop-blur-sm">
                      <Icon name={game.icon} size={22} motion="enter hover" strokeWidth={1.75} />
                    </span>
                    <span className="game-chip absolute bottom-3 right-3 bg-bg/85 backdrop-blur-sm">{T.mode(game.id)}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-base font-semibold text-text transition-colors group-hover:text-main">{text.title}</h3>
                    {loc === 'am' && <p className="text-xs text-sub">{game.englishTitle}</p>}
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-text/90">{text.description}</p>
                    <p className="mt-3 text-xs text-sub">
                      <span className="font-medium text-text/80">{T.trains}:</span> {text.skill}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-sub-alt pt-3 text-sm">
                      <BestLine best={bests[game.id]} unit={game.id === 'car-race' ? T.wpm : T.points} level={topLevel(levels, game.id)} T={T} />
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-main">
                        {T.play}
                        <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="games-together">
        <h2 id="games-together" className="mb-3 text-lg font-semibold text-text">
          {T.together}
        </h2>
        <Link href="/games/live-race" className="game-card group grid overflow-hidden sm:grid-cols-[1fr_16rem]" data-testid="live-race-link">
          <div className="flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-main/12 text-main">
              <Icon name="swords" size={26} motion="enter hover" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-base font-semibold text-text transition-colors group-hover:text-main">
                {T.live}
                <Users size={15} aria-hidden="true" className="text-sub" />
              </span>
              <span className="mt-0.5 block text-sm text-sub">{T.liveText}</span>
            </span>
            <span className="hidden shrink-0 items-center gap-1 font-medium text-main sm:inline-flex">
              {T.race}
              <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </span>
          </div>
          <div className="relative hidden border-l border-sub-alt sm:block">
            <GameCover id="live-race" className="absolute inset-0 h-full w-full" />
          </div>
        </Link>
      </section>
    </div>
  );
}
