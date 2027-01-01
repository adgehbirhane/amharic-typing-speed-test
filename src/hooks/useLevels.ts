'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getLadder, saveLevelRun, type LevelLadder, type LevelOutcome } from '@/lib/games/levels';
import type { GameId } from '@/lib/games/registry';
import type { Difficulty } from '@/lib/typing/types';

/**
 * A game's level ladder for one difficulty: which level is being played, which are open,
 * and the best score at each. It opens on the newest level, and after a win `advance`
 * moves to the next one before the next game starts.
 */
export function useLevels(game: GameId, difficulty: Difficulty) {
  const [ladder, setLadder] = useState<LevelLadder>({ unlocked: 1, best: {} });
  const [level, setLevelState] = useState(1);
  // Read straight away by the code that builds the next game, before a re-render.
  const levelRef = useRef(1);
  const wonRef = useRef(false);
  const difficultyRef = useRef(difficulty);
  difficultyRef.current = difficulty;

  const setLevel = (next: number) => {
    levelRef.current = next;
    setLevelState(next);
  };

  // Each difficulty has its own ladder: open its newest level.
  useEffect(() => {
    const saved = getLadder(game, difficulty);
    setLadder(saved);
    setLevel(saved.unlocked);
    wonRef.current = false;
  }, [game, difficulty]);

  /** Moves to an open level. */
  const pick = useCallback(
    (next: number) => {
      const saved = getLadder(game, difficultyRef.current);
      setLadder(saved);
      setLevel(Math.min(Math.max(1, Math.floor(next)), saved.unlocked));
      wonRef.current = false;
    },
    [game],
  );

  /** Saves a finished game at the current level. A win opens the next level. */
  const record = useCallback(
    (score: number, cleared: boolean): LevelOutcome => {
      const outcome = saveLevelRun(game, difficultyRef.current, levelRef.current, score, cleared);
      setLadder(outcome.ladder);
      wonRef.current = cleared;
      return outcome;
    },
    [game],
  );

  /** After a win, moves to the level it opened. Returns the level to play. */
  const advance = useCallback((): number => {
    if (wonRef.current) {
      wonRef.current = false;
      setLevel(levelRef.current + 1);
    }
    return levelRef.current;
  }, []);

  return {
    level,
    levelRef,
    unlocked: ladder.unlocked,
    best: ladder.best[String(level)] ?? 0,
    pick,
    record,
    advance,
  };
}
