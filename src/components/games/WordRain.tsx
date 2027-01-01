'use client';

import React, { useCallback, useMemo } from 'react';
import { HudItem, Hearts, TargetWord, WordGamePlayer, type FieldProps, type LevelRules } from './WordGamePlayer';
import { levelBoost } from '@/lib/games/levels';
import { gameStats, makeWordPicker, type WordGameConfig, type WordGameState } from '@/lib/games/wordGame';
import { DIFFICULTY_SPEED, gameWordPool } from '@/lib/games/words';
import type { GameSettings } from '@/lib/storage';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    score: 'ነጥብ',
    rain: 'የዝናብ ፍጥነት',
    combo: 'ተከታታይ',
    bestCombo: 'ረጅም ተከታታይ',
    caught: 'የተያዙ ቃላት',
    left: 'የቀረው ጊዜ',
    sec: (n: number) => `${n} ሰ`,
    goal: (n: number) => `ቢያንስ አንድ ልብ ይዘው ${n} ሰከንድ ይቆዩ`,
    i1: 'የሚወድቀውን ቃል ይተይቡ፤ ሲጨርሱ ቃሉ ይጠፋል።',
    i2: 'መሬት የነካ ቃል አንድ ልብ ያሳጣዎታል። 5 ልብ አለዎት።',
    i3: 'በየ20 ሰከንዱ ዝናቡ ይፈጥናል። ቢያንስ አንድ ልብ ይዘው አንድ ደቂቃ ከቆዩ ቀጣዩ ደረጃ ይከፈታል፤ እሱም በፈጣን ዝናብ ይጀምራል።',
    i4: 'ያለ ስህተት በተከታታይ መተየብ ነጥብዎን እስከ እጥፍ ያሳድጋል። ወርቃማ ቃላት ሦስት እጥፍ ናቸው።',
  },
  {
    score: 'Score',
    rain: 'Rain speed',
    combo: 'Combo',
    bestCombo: 'Best combo',
    caught: 'Words caught',
    left: 'Time left',
    sec: (n: number) => `${n}s`,
    goal: (n: number) => `last ${n} seconds with at least one heart`,
    i1: 'Type a falling word; it disappears when you finish it.',
    i2: 'A word that hits the ground costs a heart. You have 5 hearts.',
    i3: 'The rain speeds up every 20 seconds. Last a minute with a heart left to open the next level, which starts with faster rain.',
    i4: 'Typing in a row without mistakes doubles your points. Golden words score triple.',
  },
);


const LIVES = 5;
const LANES = 6;
/** Seconds of rain in each level. */
export const LEVEL_SECONDS = 60;

/**
 * Level N is a minute of rain that starts at rain speed N and rises every 20 seconds.
 * Lasting the minute with a heart left wins the level.
 */
export function wordRainConfig({ difficulty, language }: GameSettings, level = 1): WordGameConfig {
  const pace = DIFFICULTY_SPEED[difficulty] * levelBoost(level);
  return {
    lanes: LANES,
    lives: LIVES,
    durationSec: LEVEL_SECONDS,
    winOnTime: true,
    startLevel: Math.max(1, Math.floor(level)),
    levelEverySec: 20,
    spawnIntervalMs: (level) => Math.max(650, 2300 - (level - 1) * 200) / pace,
    // Seconds to fall: 10 at level 1, down to 3.5; long words fall a little slower.
    speed: (level, word) => {
      const seconds = Math.max(3.5, 10 - (level - 1) * 0.8) / pace;
      return (1 / seconds) * (1 - Math.min(0.3, Math.max(0, word.length - 4) * 0.05));
    },
    maxActive: (level) => Math.min(10, 3 + level),
    bonusChance: 0.08,
    pickWord: makeWordPicker((level) => gameWordPool(language, difficulty, level)),
  };
}

function Field({ state, effects, typed, focusId }: FieldProps) {
  return (
    <div
      className="relative h-[52vh] min-h-[340px] max-h-[560px] overflow-hidden rounded-2xl border border-sub-alt bg-gradient-to-b from-sub-alt/60 to-bg"
      data-testid="game-field"
    >
      {state.targets.map((t) => {
        const active = t.id === focusId;
        const danger = t.progress > 0.75;
        return (
          <div
            key={t.id}
            className="absolute -translate-x-1/2"
            style={{ left: `${((t.lane + 0.5) / LANES) * 100}%`, top: `calc(${t.progress} * (100% - 2.75rem))` }}
          >
            <div
              className={`rounded-full px-3 py-1 text-lg shadow-sm transition-colors sm:text-xl ${
                t.bonus ? 'bg-main text-bg' : 'bg-bg text-text'
              } ${active ? 'ring-2 ring-main' : ''} ${danger && !t.bonus ? 'text-error' : ''}`}
            >
              <Icon
                name={t.bonus ? 'star' : 'droplet'}
                size={14}
                motion={t.bonus ? 'loop' : 'none'}
                className={`mr-1 ${t.bonus ? '' : 'text-main'}`}
              />
              <TargetWord word={t.word} typed={typed} active={active} />
            </div>
          </div>
        );
      })}

      {effects.map((e) => (
        <div
          key={e.id}
          className="pointer-events-none absolute"
          style={{
            left: `${((e.target.lane + 0.5) / LANES) * 100}%`,
            top: e.type === 'miss' ? 'calc(100% - 1.5rem)' : `calc(${e.target.progress} * (100% - 2.75rem) + 1rem)`,
          }}
        >
          {e.type === 'hit' ? (
            <span className="effect-points absolute font-bold text-success">+{e.points}</span>
          ) : (
            <span className="effect-pop absolute text-error">
              <Icon name="burst" size={30} motion="none" />
            </span>
          )}
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-0 h-2 bg-main/30" />
    </div>
  );
}

function Hud(state: WordGameState) {
  const T = useText(TEXT);
  const { wpm } = gameStats(state);
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <HudItem label={T.score} value={state.score} />
      <HudItem label={T.rain} value={state.level} />
      <HudItem label={T.combo} value={`×${state.combo}`} />
      <HudItem label="WPM" value={Math.round(wpm)} />
      <Hearts lives={state.lives ?? 0} max={LIVES} />
    </div>
  );
}

export function WordRain() {
  const T = useText(TEXT);
  const details = useCallback(
    (s: WordGameState) => [
      { label: T.rain, value: s.level },
      { label: T.caught, value: s.hits },
      { label: T.bestCombo, value: s.bestCombo },
    ],
    [T],
  );
  const levels = useMemo<LevelRules>(
    () => ({
      goal: () => T.goal(LEVEL_SECONDS),
      progress: (state) => ({ label: T.left, value: T.sec(Math.ceil(LEVEL_SECONDS - state.elapsed)) }),
    }),
    [T],
  );
  return (
    <WordGamePlayer
      gameId="word-rain"
      buildConfig={wordRainConfig}
      levels={levels}
      instructions={[
        T.i1,
        T.i2,
        T.i3,
        T.i4,
      ]}
      renderField={(props) => <Field {...props} />}
      renderHud={Hud}
      details={details}
    />
  );
}
