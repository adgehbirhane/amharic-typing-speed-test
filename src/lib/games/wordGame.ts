import { isLoosePrefix } from '@/lib/typing/ethiopic';

/**
 * A framework-free engine shared by Word Rain, Balloon Pop and Typing Defense:
 * words appear in lanes and travel from progress 0 to 1. Typing a word removes
 * it; a word that reaches 1 is missed. The games differ only in direction,
 * pacing and what a miss costs, which they set through `WordGameConfig`.
 *
 * Keeping it free of React makes the rules easy to test and keeps rendering
 * cheap: the hook only reads a snapshot once per animation frame.
 */

export interface Target {
  id: number;
  word: string;
  lane: number;
  /** 0 when it appears, 1 when it is missed. */
  progress: number;
  /** Progress per second. */
  speed: number;
  bonus: boolean;
  /** Seconds since the game started when it appeared (for wobble effects). */
  bornAt: number;
}

export interface WordGameConfig {
  lanes: number;
  /** Lives lost before game over; omit for no lives. */
  lives?: number;
  /** Game length in seconds; omit for no time limit. */
  durationSec?: number;
  /** The level (or wave) the game starts at. Defaults to 1. */
  startLevel?: number;
  /** Wave mode: the game is won once this wave is cleared. */
  finalWave?: number;
  /** Timed games with lives: still having lives when the time runs out wins the game. */
  winOnTime?: boolean;
  /** Won as soon as this returns true, such as a number of words popped. */
  winWhen?: (state: Readonly<WordGameState>) => boolean;
  /** Seconds per level when not using waves. */
  levelEverySec?: number;
  /** Wave mode: how many words a wave has. The next wave starts when one is cleared. */
  waveSize?: (wave: number) => number;
  /** Pause between waves, in seconds. */
  waveBreakSec?: number;
  /** Milliseconds between new words. */
  spawnIntervalMs: (level: number) => number;
  /** Progress per second of a new word. */
  speed: (level: number, word: string) => number;
  maxActive: (level: number) => number;
  /** Chance (0-1) that a new word is a bonus word worth triple points. */
  bonusChance?: number;
  /** Lives a missed word costs (default 1). */
  missCost?: (target: Target) => number;
  /** Picks the next word. Words already on screen are passed so it can avoid them. */
  pickWord: (level: number, onScreen: readonly string[], random: () => number) => string;
}

export type GameStatus = 'playing' | 'over';

export interface GameEvent {
  type: 'hit' | 'miss' | 'mistake' | 'level' | 'wave-cleared' | 'won';
  target?: Target;
  points?: number;
}

export interface WordGameState {
  status: GameStatus;
  targets: Target[];
  elapsed: number;
  level: number;
  score: number;
  hits: number;
  misses: number;
  combo: number;
  bestCombo: number;
  /** Characters of words typed correctly. */
  hitChars: number;
  /** Keystrokes that did not match any word on screen. */
  mistakes: number;
  lives: number | null;
  /** Seconds left in the current wave break, or 0. */
  waveBreak: number;
  /** Words still to appear in the current wave (wave mode only). */
  waveRemaining: number;
  /** True when the game ended by reaching its goal. */
  won: boolean;
}

export interface InputOutcome {
  /** What the input box should show now (cleared after a hit or a wrong submit). */
  value: string;
  hit: Target | null;
  mistake: boolean;
}

const COMBO_STEP = 0.1;
const MAX_COMBO_MULTIPLIER = 2;

export function pointsFor(word: string, level: number, combo: number, bonus: boolean): number {
  const comboMultiplier = Math.min(MAX_COMBO_MULTIPLIER, 1 + combo * COMBO_STEP);
  const base = word.length * 10 * (1 + (level - 1) * 0.25);
  return Math.round(base * comboMultiplier * (bonus ? 3 : 1));
}

export function createWordGame(config: WordGameConfig, random: () => number = Math.random) {
  let nextId = 1;
  let spawnTimer = 0;
  let lastInputBad = false;
  const events: GameEvent[] = [];

  const startLevel = Math.max(1, Math.floor(config.startLevel ?? 1));
  const state: WordGameState = {
    status: 'playing',
    targets: [],
    elapsed: 0,
    level: startLevel,
    score: 0,
    hits: 0,
    misses: 0,
    combo: 0,
    bestCombo: 0,
    hitChars: 0,
    mistakes: 0,
    lives: config.lives ?? null,
    waveBreak: 0,
    waveRemaining: config.waveSize ? config.waveSize(startLevel) : 0,
    won: false,
  };

  function freeLane(): number {
    // Prefer lanes whose newest word has moved well away from the start.
    const busy = new Set(state.targets.filter((t) => t.progress < 0.35).map((t) => t.lane));
    const free = Array.from({ length: config.lanes }, (_, i) => i).filter((i) => !busy.has(i));
    const options = free.length > 0 ? free : Array.from({ length: config.lanes }, (_, i) => i);
    return options[Math.floor(random() * options.length) % options.length];
  }

  function spawn() {
    const onScreen = state.targets.map((t) => t.word);
    const word = config.pickWord(state.level, onScreen, random);
    const target: Target = {
      id: nextId++,
      word,
      lane: freeLane(),
      progress: 0,
      speed: config.speed(state.level, word),
      bonus: random() < (config.bonusChance ?? 0),
      bornAt: state.elapsed,
    };
    state.targets = [...state.targets, target];
    if (config.waveSize) state.waveRemaining--;
  }

  function end() {
    state.status = 'over';
  }

  function win() {
    state.won = true;
    state.targets = [];
    events.push({ type: 'won' });
    end();
  }

  function step(dtMs: number) {
    if (state.status !== 'playing') return;
    // Clamp long gaps (a background tab) so words never jump across the screen.
    const dt = Math.min(dtMs, 100) / 1000;
    state.elapsed += dt;

    if (config.durationSec !== undefined && state.elapsed >= config.durationSec) {
      state.elapsed = config.durationSec;
      if (config.winOnTime && (state.lives === null || state.lives > 0)) win();
      else end();
      return;
    }

    if (config.waveSize) {
      if (state.waveBreak > 0) {
        state.waveBreak = Math.max(0, state.waveBreak - dt);
        if (state.waveBreak === 0) {
          state.level++;
          state.waveRemaining = config.waveSize(state.level);
          spawnTimer = 0;
          events.push({ type: 'level' });
        }
      }
    } else if (config.levelEverySec) {
      const level = startLevel + Math.floor(state.elapsed / config.levelEverySec);
      if (level !== state.level) {
        state.level = level;
        events.push({ type: 'level' });
      }
    }

    // Move words and collect misses.
    const missed: Target[] = [];
    state.targets = state.targets
      .map((t) => ({ ...t, progress: t.progress + t.speed * dt }))
      .filter((t) => {
        if (t.progress >= 1) {
          missed.push(t);
          return false;
        }
        return true;
      });
    for (const t of missed) {
      state.misses++;
      state.combo = 0;
      if (state.lives !== null) state.lives = Math.max(0, state.lives - (config.missCost?.(t) ?? 1));
      events.push({ type: 'miss', target: t });
    }
    if (state.lives === 0) {
      end();
      return;
    }

    // New words.
    const canSpawn = config.waveSize ? state.waveBreak === 0 && state.waveRemaining > 0 : true;
    spawnTimer -= dt * 1000;
    if (canSpawn && spawnTimer <= 0 && state.targets.length < config.maxActive(state.level)) {
      spawn();
      spawnTimer = config.spawnIntervalMs(state.level);
    }

    // Wave cleared.
    if (config.waveSize && state.waveBreak === 0 && state.waveRemaining <= 0 && state.targets.length === 0) {
      events.push({ type: 'wave-cleared' });
      if (config.finalWave !== undefined && state.level >= config.finalWave) {
        win();
        return;
      }
      state.waveBreak = config.waveBreakSec ?? 3;
    }
  }

  function hit(target: Target) {
    const points = pointsFor(target.word, state.level, state.combo, target.bonus);
    state.targets = state.targets.filter((t) => t.id !== target.id);
    state.hits++;
    state.hitChars += target.word.length;
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.score += points;
    events.push({ type: 'hit', target, points });
    if (config.winWhen?.(state)) win();
  }

  function mistake() {
    state.mistakes++;
    state.combo = 0;
    events.push({ type: 'mistake' });
  }

  /** Words on screen that the typed text could still become, closest to being missed first. */
  function candidates(typed: string): Target[] {
    if (!typed) return [];
    return state.targets
      .filter((t) => isLoosePrefix(t.word, typed))
      .sort((a, b) => b.progress - a.progress);
  }

  /**
   * Handle the input box. A word is removed as soon as it is typed exactly,
   * unless a longer word on screen also starts with it; then Space or Enter
   * (`submit`) decides. A keystroke that matches no word is a mistake.
   */
  function input(rawValue: string, { composing = false, submit = false } = {}): InputOutcome {
    if (state.status !== 'playing') return { value: '', hit: null, mistake: false };
    const value = rawValue.replace(/\s+/g, ' ');
    const typed = value.trim();
    const endsWithSpace = /\s$/.test(rawValue);

    if (submit || endsWithSpace) {
      if (!typed) return { value: '', hit: null, mistake: false };
      const exact = state.targets.filter((t) => t.word === typed).sort((a, b) => b.progress - a.progress)[0];
      if (exact) {
        hit(exact);
        lastInputBad = false;
        return { value: '', hit: exact, mistake: false };
      }
      mistake();
      lastInputBad = false;
      return { value: '', hit: null, mistake: true };
    }

    const exact = state.targets.filter((t) => t.word === typed).sort((a, b) => b.progress - a.progress)[0];
    if (exact && !composing) {
      const longer = state.targets.some(
        (t) => t.id !== exact.id && t.word.length > typed.length && isLoosePrefix(t.word, typed),
      );
      if (!longer) {
        hit(exact);
        lastInputBad = false;
        return { value: '', hit: exact, mistake: false };
      }
    }

    if (composing || !typed) return { value, hit: null, mistake: false };

    const bad = candidates(typed).length === 0;
    // Count a wrong keystroke once, not again for every key typed after it.
    if (bad && !lastInputBad) {
      mistake();
      lastInputBad = true;
      return { value, hit: null, mistake: true };
    }
    if (!bad) lastInputBad = false;
    return { value, hit: null, mistake: false };
  }

  return {
    state: state as Readonly<WordGameState>,
    step,
    input,
    candidates,
    end,
    /** Events since the last call (hits, misses, ...), for sounds and effects. */
    drainEvents(): GameEvent[] {
      return events.splice(0, events.length);
    },
  };
}

export type WordGame = ReturnType<typeof createWordGame>;

/** Words per minute and accuracy for a finished or running game. */
export function gameStats(state: Pick<WordGameState, 'hits' | 'hitChars' | 'mistakes' | 'elapsed'>) {
  const minutes = Math.max(state.elapsed, 1) / 60;
  const attempts = state.hitChars + state.mistakes;
  return {
    wpm: state.hits / minutes,
    accuracy: attempts === 0 ? 0 : (state.hitChars / attempts) * 100,
  };
}

/**
 * A word picker that avoids words already on screen and, where it can, words
 * that start with the same letter as one on screen, so the first keystroke
 * picks out one word.
 */
export function makeWordPicker(pools: (level: number) => readonly string[]) {
  return (level: number, onScreen: readonly string[], random: () => number): string => {
    const pool = pools(level);
    const firsts = new Set(onScreen.map((w) => w[0]));
    const fresh = pool.filter((w) => !onScreen.includes(w));
    const distinct = fresh.filter((w) => !firsts.has(w[0]));
    const options = distinct.length > 0 ? distinct : fresh.length > 0 ? fresh : pool;
    return options[Math.floor(random() * options.length) % options.length];
  };
}
