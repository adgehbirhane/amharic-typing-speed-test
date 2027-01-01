'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useOptions } from '@/hooks/useOptions';
import { GameShell, improvementTip, type GameSummary } from './GameShell';
import { GameInput, type GameInputHandle } from './GameInput';
import { useWordGame, type Effect } from '@/hooks/useWordGame';
import { gameStats, type Target, type WordGameConfig, type WordGameState } from '@/lib/games/wordGame';
import { gameById, type GameId } from '@/lib/games/registry';
import { getGameSettings, saveGameResult, saveGameSettings, type GameSettings } from '@/lib/storage';
import { recordPractice } from '@/lib/progress';
import { Icon } from '@/components/icons/Icon';
import { useLevels } from '@/hooks/useLevels';
import { useText } from '@/hooks/useText';
import { LEVEL_TEXT, LevelPicker } from './LevelPicker';

export interface FieldProps {
  state: WordGameState;
  effects: Effect[];
  typed: string;
  /** The word the typist is most likely typing, if any. */
  focusId: number | null;
  settings: GameSettings;
}

/** A levelled game: each level has a goal, and reaching it opens the next level. */
export interface LevelRules {
  /** What the level asks for, in a few words, such as "hold off waves 3 to 5". */
  goal: (settings: GameSettings, level: number) => string;
  /** Progress toward the goal for the score bar, such as "12/20". */
  progress?: (state: WordGameState, settings: GameSettings, level: number) => { label: string; value: React.ReactNode };
}

interface WordGamePlayerProps {
  gameId: GameId;
  /** The rules for a game at a level (level 1 when the game has no levels). */
  buildConfig: (settings: GameSettings, level: number) => WordGameConfig;
  levels?: LevelRules;
  instructions: string[];
  renderField: (props: FieldProps) => React.ReactNode;
  renderHud: (state: WordGameState) => React.ReactNode;
  details: (state: WordGameState) => GameSummary['details'];
}

/** Everything the three word games share: settings, saving, input and summary. */
export function WordGamePlayer({ gameId, buildConfig, levels: rules, instructions, renderField, renderHud, details }: WordGamePlayerProps) {
  const L = useText(LEVEL_TEXT);
  const game = gameById(gameId);
  const { locale } = useOptions();
  const localeRef = useRef(locale);
  localeRef.current = locale;
  const [settings, setSettings] = useState<GameSettings>({ difficulty: 'easy', language: 'amharic' });
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [typed, setTyped] = useState('');
  const inputRef = useRef<GameInputHandle>(null);

  useEffect(() => setSettings(getGameSettings()), []);
  const levels = useLevels(gameId, settings.difficulty);
  const { levelRef, record, advance } = levels;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const rulesRef = useRef(rules);
  rulesRef.current = rules;

  const changeSettings = (next: GameSettings) => {
    setSettings(next);
    saveGameSettings(next);
  };

  const onOver = useCallback(
    (state: WordGameState) => {
      const { wpm, accuracy } = gameStats(state);
      const saved = saveGameResult(gameId, { score: state.score, wpm: Math.round(wpm), accuracy: Math.round(accuracy) });
      const levelRules = rulesRef.current;
      const level = levelRef.current;
      if (levelRules) record(state.score, state.won);
      setSummary({
        score: state.score,
        wpm,
        accuracy,
        previousBest: saved.previousBest,
        isNewBest: saved.isNewBest,
        headline: levelRules ? (state.won ? L.cleared(level) : L.notCleared(level)) : undefined,
        missed: levelRules ? !state.won : undefined,
        againLabel: levelRules ? (state.won ? L.nextLevel : L.tryAgain) : undefined,
        details: levelRules
          ? [{ label: L.goalLabel, value: levelRules.goal(settingsRef.current, level) }, ...details(state)]
          : details(state),
        tip: levelRules && state.won ? { icon: 'trophy', text: L.opened(level + 1) } : improvementTip(accuracy, wpm, localeRef.current),
        notice: recordPractice(state.elapsed),
      });
    },
    [details, gameId, L, record, levelRef],
  );

  // Built when a game starts, so it always uses the level about to be played.
  const createConfig = useCallback(() => buildConfig(settings, rules ? levelRef.current : 1), [buildConfig, settings, rules, levelRef]);
  const { status, snapshot, countdown, effects, start, pause, resume, handleInput, candidates } = useWordGame({
    createConfig,
    onOver,
  });

  const statusRef = useRef<string>('ready');
  const begin = useCallback(() => {
    // After a win, the main button (or Enter) plays the next level.
    if (statusRef.current === 'over' && rulesRef.current) advance();
    setSummary(null);
    inputRef.current?.clear();
    start();
  }, [start, advance]);

  // Keep the input focused while playing.
  useEffect(() => {
    if (status === 'playing' || status === 'countdown') inputRef.current?.focus();
  }, [status]);

  statusRef.current = status;

  const focus: Target | undefined = typed ? candidates(typed)[0] : undefined;

  const level = rules ? levels.level : 1;
  const config = buildConfig(settings, level);
  const emptyState: WordGameState = {
    status: 'playing',
    targets: [],
    elapsed: 0,
    level: config.startLevel ?? 1,
    score: 0,
    hits: 0,
    misses: 0,
    combo: 0,
    bestCombo: 0,
    hitChars: 0,
    mistakes: 0,
    lives: config.lives ?? null,
    waveBreak: 0,
    waveRemaining: 0,
    won: false,
  };
  const state = snapshot ?? emptyState;

  return (
    <GameShell
      game={game}
      settings={settings}
      onSettingsChange={changeSettings}
      status={status}
      countdown={countdown}
      hud={
        rules?.progress ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <HudItem {...rules.progress(state, settings, level)} />
            <div className="min-w-0 flex-1">{renderHud(state)}</div>
          </div>
        ) : (
          renderHud(state)
        )
      }
      actions={
        rules ? (
          <LevelPicker
            level={level}
            unlocked={levels.unlocked}
            onChange={levels.pick}
            disabled={status === 'playing' || status === 'countdown' || status === 'paused'}
            best={levels.best || undefined}
          />
        ) : undefined
      }
      goal={rules ? L.goal(level, rules.goal(settings, level)) : undefined}
      instructions={instructions}
      summary={summary}
      onStart={begin}
      onPause={pause}
      onResume={resume}
      input={
        <GameInput
          ref={inputRef}
          language={settings.language}
          disabled={status !== 'playing'}
          onType={handleInput}
          onTypedChange={setTyped}
          placeholder={settings.language === 'amharic' ? 'ቃሉን ይተይቡ…' : 'Type a word…'}
        />
      }
    >
      {renderField({ state, effects, typed, focusId: focus?.id ?? null, settings })}
    </GameShell>
  );
}

/** A word with the part already typed highlighted. */
export function TargetWord({ word, typed, active, className = '' }: { word: string; typed: string; active: boolean; className?: string }) {
  const done = active ? Math.min(typed.length, word.length) : 0;
  return (
    <span className={`game-word ${className}`}>
      <span className="text-main">{word.slice(0, done)}</span>
      <span>{word.slice(done)}</span>
    </span>
  );
}

export function Hearts({ lives, max }: { lives: number; max: number }) {
  return (
    <span aria-label={`${lives} of ${max} lives`} role="img" className="inline-flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Icon
          key={i}
          name="heart"
          size={16}
          motion={i === lives - 1 && lives <= 2 ? 'loop' : 'none'}
          fill={i < lives ? 'currentColor' : 'none'}
          className={i < lives ? 'text-error' : 'text-sub'}
        />
      ))}
    </span>
  );
}

export function HudItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-xs text-sub">{label}</span>
      <span className="text-lg font-semibold tabular-nums text-main">{value}</span>
    </div>
  );
}
