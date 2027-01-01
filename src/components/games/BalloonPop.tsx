'use client';

import React, { useCallback, useMemo } from 'react';
import { HudItem, TargetWord, WordGamePlayer, type FieldProps, type LevelRules } from './WordGamePlayer';
import { levelBoost } from '@/lib/games/levels';
import { gameStats, makeWordPicker, type WordGameConfig, type WordGameState } from '@/lib/games/wordGame';
import { DIFFICULTY_SPEED, gameWordPool } from '@/lib/games/words';
import type { GameSettings } from '@/lib/storage';
import type { Difficulty } from '@/lib/typing/types';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    score: 'ነጥብ',
    combo: 'ተከታታይ',
    bestCombo: 'ረጅም ተከታታይ',
    seconds: 'ሰከንድ',
    popped: 'የፈነዱ',
    missed: 'ያመለጡ',
    i1: 'ፊኛው ላይ ያለውን ቃል ይተይቡ፤ ፊኛው ይፈነዳል።',
    i2: (n: number) => `${n} ሰከንድ አለዎት። ፊኛዎቹ ቀስ በቀስ ይፈጥናሉ። የደረጃውን ያህል ፊኛ ሲያፈነዱ ቀጣዩ ደረጃ ይከፈታል።`,
    goal: (pops: number, sec: number) => `በ${sec} ሰከንድ ${pops} ፊኛዎችን ያፈንዱ`,
    i3: 'ወርቃማ ፊኛዎች ሦስት እጥፍ ነጥብ አላቸው።',
    i4: 'ስህተት ተከታታይ ጉርሻዎን ያቋርጣል፤ ትክክለኛነት ይክሳል።',
  },
  {
    score: 'Score',
    combo: 'Combo',
    bestCombo: 'Best combo',
    seconds: 'Seconds',
    popped: 'Popped',
    missed: 'Missed',
    i1: 'Type the word on a balloon to pop it.',
    i2: (n: number) => `You have ${n} seconds. The balloons slowly speed up. Pop the level's number of balloons to open the next level.`,
    goal: (pops: number, sec: number) => `pop ${pops} balloons in ${sec} seconds`,
    i3: 'Golden balloons score triple.',
    i4: 'A mistake breaks your combo bonus; accuracy pays.',
  },
);


const LANES = 5;
export const BALLOON_SECONDS = 60;
const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#f97316', '#ec4899'];

/** Balloons to pop at level 1, and the most any level asks for (about 80% of all the balloons). */
const FIRST_GOAL: Record<Difficulty, number> = { easy: 15, medium: 20, hard: 25 };
const TOP_GOAL: Record<Difficulty, number> = { easy: 95, medium: 119, hard: 159 };
/** Each level asks for this many more balloons. */
export const GOAL_STEP = 3;

/** How many balloons level N asks for. */
export function popGoal(difficulty: Difficulty, level: number): number {
  return Math.min(TOP_GOAL[difficulty], FIRST_GOAL[difficulty] + GOAL_STEP * (Math.max(1, Math.floor(level)) - 1));
}

/**
 * Level N is a minute of balloons that start at speed N. Popping the level's number of
 * balloons before the minute is up wins it.
 */
export function balloonConfig({ difficulty, language }: GameSettings, level = 1): WordGameConfig {
  const pace = DIFFICULTY_SPEED[difficulty] * levelBoost(level);
  const goal = popGoal(difficulty, level);
  return {
    lanes: LANES,
    durationSec: BALLOON_SECONDS,
    startLevel: Math.max(1, Math.floor(level)),
    winWhen: (state) => state.hits >= goal,
    levelEverySec: 15,
    spawnIntervalMs: (level) => Math.max(600, 1700 - (level - 1) * 280) / pace,
    // Seconds to float away: 8 at the start, 4 near the end of the minute.
    speed: (level) => 1 / (Math.max(4, 8 - (level - 1) * 1.2) / pace),
    maxActive: (level) => Math.min(9, 4 + level),
    bonusChance: 0.12,
    pickWord: makeWordPicker((level) => gameWordPool(language, difficulty, level)),
  };
}

function balloonX(lane: number, id: number, elapsed: number) {
  const center = ((lane + 0.5) / LANES) * 100;
  return center + Math.sin(elapsed * 1.4 + id) * 3;
}

function Field({ state, effects, typed, focusId }: FieldProps) {
  return (
    <div
      className="relative h-[52vh] min-h-[340px] max-h-[560px] overflow-hidden rounded-2xl border border-sub-alt bg-gradient-to-t from-sub-alt/60 to-bg"
      data-testid="game-field"
    >
      {state.targets.map((t) => {
        const active = t.id === focusId;
        const color = t.bonus ? '#eab308' : COLORS[t.id % COLORS.length];
        return (
          <div
            key={t.id}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${balloonX(t.lane, t.id, state.elapsed)}%`, top: `calc(${1 - t.progress} * 100% - 2rem)` }}
          >
            <div
              className={`flex min-h-14 min-w-14 items-center justify-center rounded-[50%] px-3 py-3 text-lg text-white shadow-md sm:text-xl ${
                active ? 'ring-4 ring-main' : ''
              }`}
              style={{ backgroundColor: color, textShadow: '0 1px 2px rgba(0,0,0,0.45)' }}
            >
              <TargetWord word={t.word} typed={typed} active={active} className="[&>span:first-child]:text-yellow-200" />
            </div>
            <div className="h-6 w-px bg-sub" />
          </div>
        );
      })}

      {effects
        .filter((e) => e.type === 'hit')
        .map((e) => (
          <div
            key={e.id}
            className="pointer-events-none absolute"
            style={{ left: `${balloonX(e.target.lane, e.target.id, state.elapsed)}%`, top: `calc(${1 - e.target.progress} * 100%)` }}
          >
            <span className="effect-pop absolute text-main">
              <Icon name="burst" size={36} motion="none" />
            </span>
            <span className="effect-points absolute font-bold text-success">+{e.points}</span>
          </div>
        ))}
    </div>
  );
}

function Hud(state: WordGameState) {
  const T = useText(TEXT);
  const { wpm } = gameStats(state);
  const left = Math.max(0, Math.ceil(BALLOON_SECONDS - state.elapsed));
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <HudItem label={T.seconds} value={left} />
      <HudItem label={T.score} value={state.score} />
      <HudItem label={T.combo} value={`×${state.combo}`} />
      <HudItem label="WPM" value={Math.round(wpm)} />
    </div>
  );
}

export function BalloonPop() {
  const T = useText(TEXT);
  const details = useCallback(
    (s: WordGameState) => [
      { label: T.popped, value: s.hits },
      { label: T.missed, value: s.misses },
      { label: T.bestCombo, value: s.bestCombo },
    ],
    [T],
  );
  const levels = useMemo<LevelRules>(
    () => ({
      goal: (settings, level) => T.goal(popGoal(settings.difficulty, level), BALLOON_SECONDS),
      progress: (state, settings, level) => ({ label: T.popped, value: `${state.hits}/${popGoal(settings.difficulty, level)}` }),
    }),
    [T],
  );
  return (
    <WordGamePlayer
      gameId="balloon-pop"
      buildConfig={balloonConfig}
      levels={levels}
      instructions={[
        T.i1,
        T.i2(BALLOON_SECONDS),
        T.i3,
        T.i4,
      ]}
      renderField={(props) => <Field {...props} />}
      renderHud={Hud}
      details={details}
    />
  );
}
