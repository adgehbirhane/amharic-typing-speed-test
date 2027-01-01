'use client';

import React, { useCallback, useMemo } from 'react';
import { HudItem, TargetWord, WordGamePlayer, type FieldProps, type LevelRules } from './WordGamePlayer';
import { gameStats, makeWordPicker, type WordGameConfig, type WordGameState } from '@/lib/games/wordGame';
import { DIFFICULTY_SPEED, gameWordPool } from '@/lib/games/words';
import type { GameSettings } from '@/lib/storage';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    score: 'ነጥብ',
    level: 'ደረጃ',
    combo: 'ተከታታይ',
    bestCombo: 'ረጅም ተከታታይ',
    held: (n: number) => `ማዕበል ${n} ተመከተ! ቀጣዩ ማዕበል እየመጣ ነው…`,
    wave: 'ማዕበል',
    fort: 'ምሽግ',
    reached: 'የደረሱበት ማዕበል',
    stopped: 'የቆሙ ቃላት',
    i1: 'ቃላት ከቀኝ ወደ ምሽግዎ ይጓዛሉ። ቃሉን በመተየብ ያስቁሙት።',
    i2: (n: number) => `ምሽጉ ${n} ጥንካሬ አለው። ምሽጉ የደረሰ ቃል 1 ይቀንሳል፤ ጋሻ ያላቸው ቃላት 2 ይቀንሳሉ።`,
    i3: 'እያንዳንዱ ማዕበል ከበፊቱ የበለጠ እና ፈጣን ነው። የደረጃውን ሦስት ማዕበሎች ሲመክቱ ቀጣዩ ደረጃ ይከፈታል፤ እሱም ከአንድ ማዕበል ከፍ ብሎ ይጀምራል።',
    goal: (from: number, to: number) => `ማዕበል ${from} እስከ ${to} ይመክቱ`,
    levelWave: 'የደረጃው ማዕበል',
    i4: 'ጋሻ ያላቸው ቃላት ሦስት እጥፍ ነጥብ ይሰጣሉ።',
  },
  {
    score: 'Score',
    level: 'Level',
    combo: 'Combo',
    bestCombo: 'Best combo',
    held: (n: number) => `Wave ${n} held off! The next wave is coming…`,
    wave: 'Wave',
    fort: 'Fort',
    reached: 'Wave reached',
    stopped: 'Words stopped',
    i1: 'Words march from the right toward your fort. Stop each one by typing it.',
    i2: (n: number) => `The fort has ${n} strength. A word that reaches it takes 1; shielded words take 2.`,
    i3: 'Each wave is bigger and faster than the last. Hold off a level\'s three waves to open the next level, which starts one wave further on.',
    goal: (from: number, to: number) => `hold off waves ${from} to ${to}`,
    levelWave: 'Level wave',
    i4: 'Shielded words score triple.',
  },
);


const LANES = 5;
export const CASTLE_HP = 10;
const CASTLE_WIDTH = 14; // percent of the field

/** Waves to hold off in each level. */
export const WAVES_PER_LEVEL = 3;
/** The first and last wave of a level: level 1 is waves 1 to 3, level 2 is waves 2 to 4, and so on. */
export function levelWaves(level: number): { from: number; to: number } {
  const from = Math.max(1, Math.floor(level));
  return { from, to: from + WAVES_PER_LEVEL - 1 };
}
/** Once the waves reach their top speed, higher levels still speed the words up a little, up to 60% more. */
export function levelBoost(level: number): number {
  return Math.min(1.6, 1 + 0.03 * (Math.max(1, level) - 1));
}

export function defenseConfig({ difficulty, language }: GameSettings, level = 1): WordGameConfig {
  const pace = DIFFICULTY_SPEED[difficulty] * levelBoost(level);
  const { from, to } = levelWaves(level);
  return {
    lanes: LANES,
    lives: CASTLE_HP,
    startLevel: from,
    finalWave: to,
    waveSize: (wave) => 4 + wave * 2,
    waveBreakSec: 2.5,
    spawnIntervalMs: (wave) => Math.max(800, 2600 - (wave - 1) * 250) / pace,
    // Seconds to reach the castle: 15 in wave 1, down to 5.
    speed: (wave) => 1 / (Math.max(5, 15 - (wave - 1) * 1.25) / pace),
    maxActive: (wave) => Math.min(9, 2 + wave),
    bonusChance: 0.1,
    // Armoured words (marked with a shield) hit the castle twice as hard.
    missCost: (t) => (t.bonus ? 2 : 1),
    pickWord: makeWordPicker((wave) => gameWordPool(language, difficulty, wave)),
  };
}

function Field({ state, effects, typed, focusId }: FieldProps) {
  const T = useText(TEXT);
  const hp = state.lives ?? CASTLE_HP;
  return (
    <div
      className="relative h-[52vh] min-h-[340px] max-h-[520px] overflow-hidden rounded-2xl border border-sub-alt bg-gradient-to-r from-sub-alt/70 to-bg"
      data-testid="game-field"
    >
      {/* Castle */}
      <div
        className="absolute inset-y-0 left-0 flex flex-col items-center justify-center gap-2 border-r-4 border-main/40 bg-sub-alt/80"
        style={{ width: `${CASTLE_WIDTH}%` }}
      >
        <span className={hp <= 3 ? 'animate-pulse text-error' : 'text-main'}>
          <Icon name="castle" size={44} strokeWidth={1.6} motion="enter" />
        </span>
        <div className="h-2 w-3/4 overflow-hidden rounded-full bg-bg" aria-label={`Castle ${hp} of ${CASTLE_HP}`}>
          <div
            className={`h-full ${hp <= 3 ? 'bg-error' : 'bg-success'} transition-all`}
            style={{ width: `${(hp / CASTLE_HP) * 100}%` }}
          />
        </div>
      </div>

      {state.targets.map((t) => {
        const active = t.id === focusId;
        const left = CASTLE_WIDTH + (1 - t.progress) * (100 - CASTLE_WIDTH - 6);
        return (
          <div
            key={t.id}
            className="absolute flex -translate-y-1/2 items-center gap-1"
            style={{ left: `${left}%`, top: `${((t.lane + 0.5) / LANES) * 100}%` }}
          >
            <Icon
              name={t.bonus ? 'shield' : 'swords'}
              size={18}
              motion="loop"
              className={t.bonus ? 'text-error' : 'text-text'}
            />
            <span
              className={`rounded-md px-2 py-0.5 text-lg sm:text-xl ${t.bonus ? 'bg-error/20 text-error' : 'bg-bg text-text'} ${
                active ? 'ring-2 ring-main' : ''
              }`}
            >
              <TargetWord word={t.word} typed={typed} active={active} />
            </span>
          </div>
        );
      })}

      {effects.map((e) => (
        <div
          key={e.id}
          className="pointer-events-none absolute"
          style={{
            left: e.type === 'miss' ? `${CASTLE_WIDTH}%` : `${CASTLE_WIDTH + (1 - e.target.progress) * (100 - CASTLE_WIDTH - 6)}%`,
            top: `${((e.target.lane + 0.5) / LANES) * 100}%`,
          }}
        >
          {e.type === 'hit' ? (
            <span className="effect-points absolute font-bold text-success">+{e.points}</span>
          ) : (
            <span className="effect-pop absolute text-error">
              <Icon name="burst" size={36} motion="none" />
            </span>
          )}
        </div>
      ))}

      {state.waveBreak > 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="rounded-xl bg-bg/80 px-4 py-2 text-xl font-semibold text-main">
            {T.held(state.level)}
          </p>
        </div>
      )}
    </div>
  );
}

function Hud(state: WordGameState) {
  const T = useText(TEXT);
  const { wpm } = gameStats(state);
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <HudItem label={T.wave} value={state.level} />
      <HudItem label={T.score} value={state.score} />
      <HudItem label={T.fort} value={`${state.lives ?? CASTLE_HP}/${CASTLE_HP}`} />
      <HudItem label={T.combo} value={`×${state.combo}`} />
      <HudItem label="WPM" value={Math.round(wpm)} />
    </div>
  );
}

export function TypingDefense() {
  const T = useText(TEXT);
  const details = useCallback(
    (s: WordGameState) => [
      { label: T.reached, value: s.level },
      { label: T.stopped, value: s.hits },
      { label: T.bestCombo, value: s.bestCombo },
    ],
    [T],
  );
  const levels = useMemo<LevelRules>(
    () => ({
      goal: (_settings, level) => {
        const { from, to } = levelWaves(level);
        return T.goal(from, to);
      },
      progress: (state, _settings, level) => ({
        label: T.levelWave,
        value: `${Math.min(WAVES_PER_LEVEL, state.level - levelWaves(level).from + 1)}/${WAVES_PER_LEVEL}`,
      }),
    }),
    [T],
  );
  return (
    <WordGamePlayer
      gameId="typing-defense"
      buildConfig={defenseConfig}
      levels={levels}
      instructions={[
        T.i1,
        T.i2(CASTLE_HP),
        T.i3,
        T.i4,
      ]}
      renderField={(props) => <Field {...props} />}
      renderHud={Hud}
      details={details}
    />
  );
}
