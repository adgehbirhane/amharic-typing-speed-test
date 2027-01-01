import { describe, expect, it } from 'vitest';
import { createWordGame, gameStats, makeWordPicker, pointsFor, type WordGameConfig } from './wordGame';
import { gameWordPool } from './words';
import { wordRainConfig } from '@/components/games/WordRain';
import { balloonConfig, BALLOON_SECONDS, GOAL_STEP, popGoal } from '@/components/games/BalloonPop';
import { defenseConfig, CASTLE_HP, levelWaves } from '@/components/games/TypingDefense';
import { levelBoost } from './levels';
import { LEVEL_SECONDS } from '@/components/games/WordRain';

function config(overrides: Partial<WordGameConfig> = {}, words = ['ሰላም', 'ቤት', 'ውሃ']): WordGameConfig {
  let i = 0;
  return {
    lanes: 3,
    spawnIntervalMs: () => 1000,
    speed: () => 0.25, // 4 seconds to cross
    maxActive: () => 5,
    pickWord: () => words[i++ % words.length],
    ...overrides,
  };
}

function run(game: ReturnType<typeof createWordGame>, ms: number) {
  for (let t = 0; t < ms; t += 50) game.step(50);
}

describe('word game engine', () => {
  it('spawns words and moves them along', () => {
    const game = createWordGame(config());
    game.step(16);
    expect(game.state.targets).toHaveLength(1);
    run(game, 1000);
    expect(game.state.targets.length).toBeGreaterThanOrEqual(2);
    expect(game.state.targets[0].progress).toBeGreaterThan(0.2);
  });

  it('removes a word as soon as it is typed exactly', () => {
    const game = createWordGame(config());
    game.step(16);
    expect(game.input('ሰላ').hit).toBeNull();
    const outcome = game.input('ሰላም');
    expect(outcome.hit?.word).toBe('ሰላም');
    expect(outcome.value).toBe('');
    expect(game.state.targets).toHaveLength(0);
    expect(game.state.hits).toBe(1);
    expect(game.state.score).toBeGreaterThan(0);
  });

  it('does not count a half-built Amharic syllable as a mistake', () => {
    const game = createWordGame(config());
    game.step(16);
    // The input method first shows ስ (sixth form) before the vowel turns it into ሰ.
    expect(game.input('ስ').mistake).toBe(false);
    expect(game.input('ሰ').mistake).toBe(false);
    expect(game.state.mistakes).toBe(0);
  });

  it('counts a wrong keystroke once and resets the combo', () => {
    const game = createWordGame(config());
    game.step(16);
    game.input('ሰላም');
    run(game, 1100);
    expect(game.state.combo).toBe(1);
    expect(game.input('ዝ').mistake).toBe(true);
    expect(game.input('ዝዝ').mistake).toBe(false);
    expect(game.state.mistakes).toBe(1);
    expect(game.state.combo).toBe(0);
  });

  it('waits for Space or Enter when a longer word starts with the typed text', () => {
    const game = createWordGame(config({}, ['ቤት', 'ቤትም']));
    run(game, 1100); // both words on screen
    expect(game.state.targets.map((t) => t.word).sort()).toEqual(['ቤት', 'ቤትም']);
    expect(game.input('ቤት').hit).toBeNull();
    expect(game.input('ቤት', { submit: true }).hit?.word).toBe('ቤት');
    expect(game.input('ቤትም').hit?.word).toBe('ቤትም');
  });

  it('submitting a wrong word is a mistake and clears the box', () => {
    const game = createWordGame(config());
    game.step(16);
    const outcome = game.input('ዝናብ ');
    expect(outcome.mistake).toBe(true);
    expect(outcome.value).toBe('');
  });

  it('loses a life for every missed word and ends at zero', () => {
    const game = createWordGame(config({ lives: 2 }));
    run(game, 4100);
    expect(game.state.misses).toBe(1);
    expect(game.state.lives).toBe(1);
    run(game, 2000);
    expect(game.state.lives).toBe(0);
    expect(game.state.status).toBe('over');
  });

  it('ends a timed game exactly at the time limit', () => {
    const game = createWordGame(config({ durationSec: 3 }));
    run(game, 5000);
    expect(game.state.status).toBe('over');
    expect(game.state.elapsed).toBe(3);
  });

  it('levels up over time', () => {
    const game = createWordGame(config({ levelEverySec: 2, speed: () => 0.01 }));
    run(game, 4100);
    expect(game.state.level).toBe(3);
  });

  it('runs waves with a break between them', () => {
    const game = createWordGame(config({ waveSize: (w) => w + 1, waveBreakSec: 1, speed: () => 0.01 }));
    // Wave 1 has two words.
    run(game, 2100);
    expect(game.state.waveRemaining).toBe(0);
    for (const t of [...game.state.targets]) game.input(t.word);
    game.step(16);
    expect(game.state.waveBreak).toBeGreaterThan(0);
    run(game, 1100);
    expect(game.state.level).toBe(2);
    expect(game.state.waveRemaining).toBeGreaterThan(0);
  });

  it('never lets a long pause teleport words across the screen', () => {
    const game = createWordGame(config());
    game.step(16);
    game.step(60_000);
    expect(game.state.targets[0]?.progress ?? 1).toBeLessThan(0.1);
  });

  it('applies a custom miss cost', () => {
    const game = createWordGame(config({ lives: 5, bonusChance: 1, missCost: (t) => (t.bonus ? 2 : 1) }));
    run(game, 4100);
    expect(game.state.lives).toBe(3);
  });
});

describe('winning a level', () => {
  it('starts at the level it is given', () => {
    const waves = createWordGame(config({ startLevel: 4, waveSize: (w) => w }));
    expect(waves.state.level).toBe(4);
    expect(waves.state.waveRemaining).toBe(4);
    const timed = createWordGame(config({ startLevel: 3, levelEverySec: 2, speed: () => 0.01 }));
    run(timed, 2100);
    expect(timed.state.level).toBe(4);
  });

  it('is won once the final wave is cleared, and not before', () => {
    const game = createWordGame(config({ waveSize: () => 1, waveBreakSec: 0.5, finalWave: 2, speed: () => 0.01 }));
    const clear = () => {
      run(game, 1100);
      for (const t of [...game.state.targets]) game.input(t.word);
      game.step(16);
    };
    clear();
    expect(game.state.status).toBe('playing');
    run(game, 600);
    expect(game.state.level).toBe(2);
    clear();
    expect(game.state.status).toBe('over');
    expect(game.state.won).toBe(true);
    expect(game.drainEvents().some((e) => e.type === 'won')).toBe(true);
  });

  it('losing every life is never a win', () => {
    const game = createWordGame(config({ lives: 1, waveSize: () => 3, finalWave: 1 }));
    run(game, 6000);
    expect(game.state.status).toBe('over');
    expect(game.state.won).toBe(false);
  });

  it('a timed game with lives is won by lasting until the end', () => {
    const lasted = createWordGame(config({ lives: 3, durationSec: 2, winOnTime: true }));
    run(lasted, 2100);
    expect(lasted.state.won).toBe(true);
    const lost = createWordGame(config({ lives: 1, durationSec: 20, winOnTime: true }));
    run(lost, 20_000);
    expect(lost.state.won).toBe(false);
  });

  it('is won the moment its goal is reached', () => {
    const game = createWordGame(config({ durationSec: 60, winWhen: (s) => s.hits >= 2, speed: () => 0.01 }));
    run(game, 2100);
    game.input(game.state.targets[0].word);
    expect(game.state.status).toBe('playing');
    game.input(game.state.targets[0].word);
    expect(game.state.status).toBe('over');
    expect(game.state.won).toBe(true);
    expect(game.state.targets).toHaveLength(0);
  });

  it('without a goal a timed game simply ends', () => {
    const game = createWordGame(config({ durationSec: 1 }));
    run(game, 1100);
    expect(game.state.won).toBe(false);
  });
});

describe('typing defense levels', () => {
  const settings = { difficulty: 'medium', language: 'amharic' } as const;

  it('each level is three waves, starting one wave later than the level before', () => {
    expect(levelWaves(1)).toEqual({ from: 1, to: 3 });
    expect(levelWaves(7)).toEqual({ from: 7, to: 9 });
    const c = defenseConfig(settings, 5);
    expect(c.startLevel).toBe(5);
    expect(c.finalWave).toBe(7);
  });

  it('level 1 plays exactly like the original game and later levels are faster', () => {
    const one = defenseConfig(settings, 1);
    expect(one.speed(1, 'ቤት')).toBeCloseTo(defenseConfig(settings).speed(1, 'ቤት'));
    // Past the wave speed limit, higher levels still speed up, up to a limit.
    expect(defenseConfig(settings, 30).speed(30, 'ቤት')).toBeGreaterThan(defenseConfig(settings, 12).speed(30, 'ቤት'));
    expect(levelBoost(999)).toBe(1.6);
  });

  it('a level can be held off by a perfect typist', () => {
    for (const level of [1, 5, 20, 100]) {
      const game = createWordGame({ ...defenseConfig(settings, level), bonusChance: 0 });
      for (let t = 0; t < 600_000 && game.state.status === 'playing'; t += 50) {
        game.step(50);
        // Type every word as soon as it is a quarter of the way across.
        for (const w of game.state.targets.filter((x) => x.progress > 0.25)) game.input(w.word, { submit: true });
      }
      expect(game.state.won).toBe(true);
      expect(game.state.lives).toBe(CASTLE_HP);
    }
  });
});

describe('word rain levels', () => {
  it('each level is a minute of rain that starts faster than the level before', () => {
    const settings = { difficulty: 'medium', language: 'amharic' } as const;
    const one = wordRainConfig(settings, 1);
    expect(one.durationSec).toBe(LEVEL_SECONDS);
    expect(one.winOnTime).toBe(true);
    expect(one.startLevel).toBe(1);
    expect(wordRainConfig(settings, 6).startLevel).toBe(6);
    // Level 1 falls exactly as fast as the original game.
    expect(one.speed(1, 'ቤት')).toBeCloseTo(wordRainConfig(settings).speed(1, 'ቤት'));
    expect(wordRainConfig(settings, 40).speed(40, 'ቤት')).toBeGreaterThan(wordRainConfig(settings, 15).speed(40, 'ቤት'));
  });

  it('a perfect typist lasts the minute and wins, even at high levels on hard', () => {
    for (const level of [1, 8, 30, 200]) {
      const game = createWordGame({ ...wordRainConfig({ difficulty: 'hard', language: 'amharic' }, level), bonusChance: 0 });
      for (let t = 0; t < 70_000 && game.state.status === 'playing'; t += 50) {
        game.step(50);
        for (const w of game.state.targets.filter((x) => x.progress > 0.25)) game.input(w.word, { submit: true });
      }
      expect(game.state.won).toBe(true);
      expect(game.state.lives).toBe(5);
    }
  });

  it('losing every heart before the minute is up loses the level', () => {
    const game = createWordGame(wordRainConfig({ difficulty: 'hard', language: 'amharic' }, 1));
    for (let t = 0; t < 70_000 && game.state.status === 'playing'; t += 50) game.step(50);
    expect(game.state.status).toBe('over');
    expect(game.state.won).toBe(false);
    expect(game.state.elapsed).toBeLessThan(LEVEL_SECONDS);
  });
});

describe('balloon pop levels', () => {
  const perfectPops = (difficulty: 'easy' | 'medium' | 'hard', level: number) => {
    const game = createWordGame({ ...balloonConfig({ difficulty, language: 'amharic' }, level), bonusChance: 0, winWhen: undefined });
    for (let t = 0; t < 61_000 && game.state.status === 'playing'; t += 50) {
      game.step(50);
      for (const w of game.state.targets.filter((x) => x.progress > 0.2)) game.input(w.word, { submit: true });
    }
    return game.state.hits;
  };

  it('asks for more balloons every level, up to a limit', () => {
    expect(popGoal('easy', 1)).toBe(15);
    expect(popGoal('medium', 1)).toBe(20);
    expect(popGoal('hard', 1)).toBe(25);
    expect(popGoal('medium', 2)).toBe(20 + GOAL_STEP);
    for (let level = 2; level < 60; level++) expect(popGoal('hard', level)).toBeGreaterThanOrEqual(popGoal('hard', level - 1));
    expect(popGoal('easy', 999)).toBe(95);
  });

  it('never asks for more than 80% of the balloons a level sends up', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      for (const level of [1, 2, 5, 10, 20, 30, 45, 60, 200]) {
        expect(popGoal(difficulty, level)).toBeLessThanOrEqual(Math.floor(perfectPops(difficulty, level) * 0.8));
      }
    }
  });

  it('is won the moment the goal is reached', () => {
    const game = createWordGame({ ...balloonConfig({ difficulty: 'medium', language: 'amharic' }, 1), bonusChance: 0 });
    for (let t = 0; t < 61_000 && game.state.status === 'playing'; t += 50) {
      game.step(50);
      for (const w of game.state.targets.filter((x) => x.progress > 0.2)) game.input(w.word, { submit: true });
    }
    expect(game.state.won).toBe(true);
    expect(game.state.hits).toBe(20);
    expect(game.state.elapsed).toBeLessThan(BALLOON_SECONDS);
  });

  it('running out of time short of the goal loses the level', () => {
    const game = createWordGame(balloonConfig({ difficulty: 'medium', language: 'amharic' }, 1));
    for (let t = 0; t < 61_000 && game.state.status === 'playing'; t += 50) game.step(50);
    expect(game.state.won).toBe(false);
  });
});

describe('scoring', () => {
  it('rewards longer words, higher levels, combos and bonus words', () => {
    expect(pointsFor('ቤት', 1, 0, false)).toBe(20);
    expect(pointsFor('ሰላምታ', 1, 0, false)).toBeGreaterThan(pointsFor('ቤት', 1, 0, false));
    expect(pointsFor('ቤት', 3, 0, false)).toBeGreaterThan(20);
    expect(pointsFor('ቤት', 1, 5, false)).toBe(30);
    expect(pointsFor('ቤት', 1, 100, false)).toBe(40); // combo bonus is capped at double
    expect(pointsFor('ቤት', 1, 0, true)).toBe(60);
  });

  it('reports words per minute and accuracy', () => {
    expect(gameStats({ hits: 10, hitChars: 40, mistakes: 10, elapsed: 60 })).toEqual({ wpm: 10, accuracy: 80 });
    expect(gameStats({ hits: 0, hitChars: 0, mistakes: 0, elapsed: 0 }).accuracy).toBe(0);
  });
});

describe('word picking', () => {
  it('avoids words on screen and their first letters when it can', () => {
    const pick = makeWordPicker(() => ['ሰላም', 'ሰማይ', 'ቤት']);
    for (let i = 0; i < 20; i++) {
      expect(pick(1, ['ሰላም'], Math.random)).toBe('ቤት');
    }
  });

  it('brings in harder words at higher levels', () => {
    const easy = gameWordPool('amharic', 'easy', 1);
    const later = gameWordPool('amharic', 'easy', 4);
    expect(later.length).toBeGreaterThan(easy.length);
    const longest = (list: readonly string[]) => Math.max(...list.map((w) => w.length));
    expect(longest(gameWordPool('amharic', 'hard', 1))).toBeGreaterThanOrEqual(longest(easy));
  });
});

describe('game settings', () => {
  const settings = { difficulty: 'medium', language: 'amharic' } as const;

  it('word rain gets faster with each level and gives 5 lives', () => {
    const c = wordRainConfig(settings);
    expect(c.lives).toBe(5);
    expect(c.speed(5, 'ቤት')).toBeGreaterThan(c.speed(1, 'ቤት'));
    expect(c.spawnIntervalMs(5)).toBeLessThan(c.spawnIntervalMs(1));
  });

  it('balloon pop lasts a minute and has no lives', () => {
    const c = balloonConfig(settings);
    expect(c.durationSec).toBe(BALLOON_SECONDS);
    expect(c.lives).toBeUndefined();
  });

  it('typing defense grows its waves and armoured words cost more', () => {
    const c = defenseConfig(settings);
    expect(c.lives).toBe(CASTLE_HP);
    expect(c.waveSize!(3)).toBeGreaterThan(c.waveSize!(1));
    expect(c.missCost!({ bonus: true } as never)).toBe(2);
  });

  it('hard is faster than easy', () => {
    expect(wordRainConfig({ ...settings, difficulty: 'hard' }).speed(1, 'ቤት')).toBeGreaterThan(
      wordRainConfig({ ...settings, difficulty: 'easy' }).speed(1, 'ቤት'),
    );
  });
});
