'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createWordGame,
  type GameEvent,
  type InputOutcome,
  type Target,
  type WordGame,
  type WordGameConfig,
  type WordGameState,
} from '@/lib/games/wordGame';

export type PlayStatus = 'ready' | 'countdown' | 'playing' | 'paused' | 'over';

export interface Effect {
  id: number;
  type: 'hit' | 'miss';
  target: Target;
  points?: number;
  at: number;
}

const COUNTDOWN_SECONDS = 3;
const EFFECT_MS = 700;

interface Options {
  createConfig: () => WordGameConfig;
  onOver?: (state: WordGameState) => void;
  onEvent?: (event: GameEvent) => void;
}

/** Runs a word game on requestAnimationFrame and exposes a render snapshot. */
export function useWordGame({ createConfig, onOver, onEvent }: Options) {
  const gameRef = useRef<WordGame | null>(null);
  const [status, setStatus] = useState<PlayStatus>('ready');
  const statusRef = useRef<PlayStatus>('ready');
  const [snapshot, setSnapshot] = useState<WordGameState | null>(null);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [effects, setEffects] = useState<Effect[]>([]);
  const effectId = useRef(0);
  const callbacks = useRef({ createConfig, onOver, onEvent });
  callbacks.current = { createConfig, onOver, onEvent };

  const setBoth = (next: PlayStatus) => {
    statusRef.current = next;
    setStatus(next);
  };

  const publish = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    const now = performance.now();
    const fresh: Effect[] = [];
    for (const event of game.drainEvents()) {
      callbacks.current.onEvent?.(event);
      if ((event.type === 'hit' || event.type === 'miss') && event.target) {
        fresh.push({ id: ++effectId.current, type: event.type, target: event.target, points: event.points, at: now });
      }
    }
    setEffects((prev) => {
      const kept = prev.filter((e) => now - e.at < EFFECT_MS);
      return fresh.length || kept.length !== prev.length ? [...kept, ...fresh] : prev;
    });
    setSnapshot({ ...game.state, targets: game.state.targets });
  }, []);

  const start = useCallback(() => {
    gameRef.current = createWordGame(callbacks.current.createConfig());
    setEffects([]);
    setSnapshot({ ...gameRef.current.state });
    setCountdown(COUNTDOWN_SECONDS);
    setBoth('countdown');
  }, []);

  // 3, 2, 1, go.
  useEffect(() => {
    if (status !== 'countdown') return;
    if (countdown <= 0) {
      setBoth('playing');
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => window.clearTimeout(id);
  }, [status, countdown]);

  // Game loop.
  useEffect(() => {
    if (status !== 'playing') return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const game = gameRef.current;
      if (!game) return;
      game.step(now - last);
      last = now;
      publish();
      if (game.state.status === 'over') {
        setBoth('over');
        callbacks.current.onOver?.(game.state);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, publish]);

  const pause = useCallback(() => {
    if (statusRef.current === 'playing' || statusRef.current === 'countdown') setBoth('paused');
  }, []);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    setCountdown(COUNTDOWN_SECONDS);
    setBoth('countdown');
  }, []);

  // Pause when the tab is hidden or the window loses focus.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') pause();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', pause);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('blur', pause);
    };
  }, [pause]);

  const handleInput = useCallback(
    (value: string, options?: { composing?: boolean; submit?: boolean }): InputOutcome => {
      const game = gameRef.current;
      if (!game || statusRef.current !== 'playing') return { value, hit: null, mistake: false };
      const outcome = game.input(value, options);
      publish();
      return outcome;
    },
    [publish],
  );

  const candidates = useCallback((typed: string) => gameRef.current?.candidates(typed) ?? [], []);

  const quit = useCallback(() => {
    const game = gameRef.current;
    if (!game || statusRef.current === 'over' || statusRef.current === 'ready') return;
    game.end();
    publish();
    setBoth('over');
    callbacks.current.onOver?.(game.state);
  }, [publish]);

  return { status, snapshot, countdown, effects, start, pause, resume, quit, handleInput, candidates };
}
