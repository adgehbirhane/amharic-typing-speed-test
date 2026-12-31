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

export interface FieldProps {
  state: WordGameState;
  effects: Effect[];
  typed: string;
  /** The word the typist is most likely typing, if any. */
  focusId: number | null;
  settings: GameSettings;
}

interface WordGamePlayerProps {
  gameId: GameId;
  buildConfig: (settings: GameSettings) => WordGameConfig;
  instructions: string[];
  renderField: (props: FieldProps) => React.ReactNode;
  renderHud: (state: WordGameState) => React.ReactNode;
  details: (state: WordGameState) => GameSummary['details'];
}

/** Everything the three word games share: settings, saving, input and summary. */
export function WordGamePlayer({ gameId, buildConfig, instructions, renderField, renderHud, details }: WordGamePlayerProps) {
  const game = gameById(gameId);
  const { locale } = useOptions();
  const localeRef = useRef(locale);
  localeRef.current = locale;
  const [settings, setSettings] = useState<GameSettings>({ difficulty: 'easy', language: 'amharic' });
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [typed, setTyped] = useState('');
  const inputRef = useRef<GameInputHandle>(null);

  useEffect(() => setSettings(getGameSettings()), []);

  const changeSettings = (next: GameSettings) => {
    setSettings(next);
    saveGameSettings(next);
  };

  const onOver = useCallback(
    (state: WordGameState) => {
      const { wpm, accuracy } = gameStats(state);
      const saved = saveGameResult(gameId, { score: state.score, wpm: Math.round(wpm), accuracy: Math.round(accuracy) });
      setSummary({
        score: state.score,
        wpm,
        accuracy,
        previousBest: saved.previousBest,
        isNewBest: saved.isNewBest,
        details: details(state),
        tip: improvementTip(accuracy, wpm, localeRef.current),
        notice: recordPractice(state.elapsed),
      });
    },
    [details, gameId],
  );

  const createConfig = useCallback(() => buildConfig(settings), [buildConfig, settings]);
  const { status, snapshot, countdown, effects, start, pause, resume, handleInput, candidates } = useWordGame({
    createConfig,
    onOver,
  });

  const begin = useCallback(() => {
    setSummary(null);
    inputRef.current?.clear();
    start();
  }, [start]);

  // Keep the input focused while playing.
  useEffect(() => {
    if (status === 'playing' || status === 'countdown') inputRef.current?.focus();
  }, [status]);

  const focus: Target | undefined = typed ? candidates(typed)[0] : undefined;

  const emptyState: WordGameState = {
    status: 'playing',
    targets: [],
    elapsed: 0,
    level: 1,
    score: 0,
    hits: 0,
    misses: 0,
    combo: 0,
    bestCombo: 0,
    hitChars: 0,
    mistakes: 0,
    lives: buildConfig(settings).lives ?? null,
    waveBreak: 0,
    waveRemaining: 0,
  };
  const state = snapshot ?? emptyState;

  return (
    <GameShell
      game={game}
      settings={settings}
      onSettingsChange={changeSettings}
      status={status}
      countdown={countdown}
      hud={renderHud(state)}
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
