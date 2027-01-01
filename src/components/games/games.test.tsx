import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CarRace, correctPrefix, finishPlace, racerProgress, BOTS, botsForLevel, MAX_RIVAL_WPM } from './CarRace';
import { getLadder, saveLevelRun } from '@/lib/games/levels';
import { GamesHub } from './GamesHub';
import { WordRain } from './WordRain';
import { BalloonPop } from './BalloonPop';
import { TypingDefense } from './TypingDefense';
import { WordGamePlayer } from './WordGamePlayer';
import { getGameBests, saveGameResult } from '@/lib/storage';

/** Waits in small steps so React runs effects (and schedules the next timer) in between. */
async function wait(ms: number) {
  for (let t = 0; t < ms; t += 100) {
    await act(() => new Promise((r) => setTimeout(r, 100)));
  }
}

describe('car race helpers', () => {
  it('only moves the car for the correct part of the text', () => {
    expect(correctPrefix('ሰላም ነው', 'ሰላ')).toBe(2);
    expect(correctPrefix('ሰላም ነው', 'ሰለም')).toBe(1);
    expect(correctPrefix('abc', '')).toBe(0);
  });

  it('computer cars finish exactly when their speed says', () => {
    // 20 words at 20 WPM = 60 seconds.
    expect(racerProgress(20, 20, 0, 0)).toBe(0);
    expect(racerProgress(20, 20, 30_000, 0)).toBeGreaterThan(0.45);
    expect(racerProgress(20, 20, 30_000, 0)).toBeLessThan(0.55);
    expect(racerProgress(20, 20, 60_000, 0)).toBe(1);
    expect(racerProgress(20, 20, 90_000, 0)).toBe(1);
  });

  it('places the player among the racers', () => {
    const bots = BOTS.medium; // 16, 22, 28 WPM
    // 20 words: bots finish in 75 s, 54.5 s, 42.9 s.
    expect(finishPlace(30_000, bots, 20)).toBe(1);
    expect(finishPlace(50_000, bots, 20)).toBe(2);
    expect(finishPlace(60_000, bots, 20)).toBe(3);
    expect(finishPlace(100_000, bots, 20)).toBe(4);
  });
});

describe('car race levels', () => {
  it('level 1 keeps the usual rivals and every level after is faster', () => {
    expect(botsForLevel('medium', 1).map((b) => b.wpm)).toEqual(BOTS.medium.map((b) => b.wpm));
    let last = botsForLevel('medium', 1);
    for (let level = 2; level <= 20; level++) {
      const bots = botsForLevel('medium', level);
      bots.forEach((b, i) => expect(b.wpm).toBeGreaterThanOrEqual(last[i].wpm));
      expect(Math.max(...bots.map((b) => b.wpm))).toBeGreaterThan(Math.max(...last.map((b) => b.wpm)) - 1);
      last = bots;
    }
    expect(botsForLevel('hard', 500).every((b) => b.wpm <= MAX_RIVAL_WPM)).toBe(true);
  });
});

describe('games hub', () => {
  it('shows the highest level reached in a game', async () => {
    saveGameResult('car-race', { score: 30, wpm: 30, accuracy: 97 });
    saveLevelRun('car-race', 'easy', 1, 30, true);
    saveLevelRun('car-race', 'hard', 1, 40, true);
    saveLevelRun('car-race', 'hard', 2, 42, true);
    render(<GamesHub />);
    expect(await screen.findByText(/ደረጃ 3/)).toBeInTheDocument();
  });


  it('lists the four games with links and best scores', () => {
    saveGameResult('word-rain', { score: 340, wpm: 20, accuracy: 95 });
    render(<GamesHub />);
    for (const name of ['የመኪና ውድድር', 'የቃላት ዝናብ', 'ፊኛ ማፈንዳት', 'ምሽጉን ጠብቅ']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: /የቃላት ዝናብ/ })).toHaveAttribute('href', '/games/word-rain');
    expect(screen.getByText('340')).toBeInTheDocument();
  });
});

async function startGame() {
  fireEvent.click(screen.getByRole('button', { name: /ጀምር/ }));
  // 3, 2, 1, go (700 ms each).
  await wait(3200);
}

describe('word games', () => {
  it('word rain: typing a falling word scores points', async () => {
    render(<WordRain />);
    expect(screen.getByTestId('game-ready')).toBeInTheDocument();
    await startGame();
    const field = screen.getByTestId('game-field');
    await waitFor(() => expect(field.querySelector('.game-word')).not.toBeNull());
    const word = field.querySelector('.game-word')!.textContent!;
    fireEvent.change(screen.getByTestId('game-input'), { target: { value: word } });
    expect((screen.getByTestId('game-input') as HTMLInputElement).value).toBe('');
    await waitFor(() => expect(screen.getByText('ነጥብ').nextSibling?.textContent).not.toBe('0'));
  }, 20000);

  it('balloon pop and typing defense start and show words', async () => {
    for (const Game of [BalloonPop, TypingDefense]) {
      const { unmount } = render(<Game />);
      await startGame();
      await waitFor(() => expect(screen.getByTestId('game-field').querySelector('.game-word')).not.toBeNull());
      unmount();
    }
  }, 20000);

  it('typing defense shows the level goal and opens the newest level', () => {
    const { unmount } = render(<TypingDefense />);
    expect(screen.getByTestId('game-goal').textContent).toBe('ደረጃ 1፦ ማዕበል 1 እስከ 3 ይመክቱ');
    unmount();
    saveLevelRun('typing-defense', 'easy', 1, 400, true);
    saveLevelRun('typing-defense', 'easy', 2, 500, true);
    render(<TypingDefense />);
    expect(screen.getByTestId('level-current').textContent).toBe('ደረጃ 3');
    expect(screen.getByTestId('game-goal').textContent).toBe('ደረጃ 3፦ ማዕበል 3 እስከ 5 ይመክቱ');
    fireEvent.click(screen.getByRole('button', { name: 'ያለፈው ደረጃ' }));
    expect(screen.getByTestId('game-goal').textContent).toBe('ደረጃ 2፦ ማዕበል 2 እስከ 4 ይመክቱ');
  });

  it('typing defense starts a level at its first wave', async () => {
    saveLevelRun('typing-defense', 'easy', 1, 400, true);
    saveLevelRun('typing-defense', 'easy', 2, 500, true);
    render(<TypingDefense />);
    await startGame();
    expect(screen.getByText('ማዕበል').nextSibling?.textContent).toBe('3');
    expect(screen.getByText('የደረጃው ማዕበል').nextSibling?.textContent).toBe('1/3');
  }, 20000);

  it('a won level says so, opens the next level and Enter plays it', async () => {
    const words = ['ሰላም'];
    const build = (_s: unknown, level: number) => ({
      lanes: 1,
      spawnIntervalMs: () => 200,
      speed: () => 0.01,
      maxActive: () => 1,
      startLevel: level,
      winWhen: (st: { hits: number }) => st.hits >= 1,
      pickWord: () => words[0],
    });
    render(
      <WordGamePlayer
        gameId="word-rain"
        buildConfig={build}
        levels={{ goal: () => 'ቃል ይተይቡ' }}
        instructions={[]}
        renderField={(p) => <div data-testid="game-field">{p.state.targets.map((t) => <span key={t.id} className="game-word">{t.word}</span>)}</div>}
        renderHud={() => null}
        details={() => []}
      />,
    );
    await startGame();
    await waitFor(() => expect(screen.getByTestId('game-field').querySelector('.game-word')).not.toBeNull());
    fireEvent.change(screen.getByTestId('game-input'), { target: { value: 'ሰላም' } });
    expect(await screen.findByText('ደረጃ 1ን አሸነፉ!')).toBeInTheDocument();
    expect(getLadder('word-rain', 'easy').unlocked).toBe(2);
    fireEvent.keyDown(window, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('level-current').textContent).toBe('ደረጃ 2'));
  }, 20000);

  it('word rain shows its one-minute goal and the time left', async () => {
    render(<WordRain />);
    expect(screen.getByTestId('game-goal').textContent).toBe('ደረጃ 1፦ ቢያንስ አንድ ልብ ይዘው 60 ሰከንድ ይቆዩ');
    await startGame();
    expect(screen.getByText('የቀረው ጊዜ').nextSibling?.textContent).toMatch(/^(60|59) ሰ$/);
    expect(screen.getByText('የዝናብ ፍጥነት').nextSibling?.textContent).toBe('1');
  }, 20000);

  it('balloon pop shows how many balloons the level asks for', async () => {
    render(<BalloonPop />);
    expect(screen.getByTestId('game-goal').textContent).toBe('ደረጃ 1፦ በ60 ሰከንድ 15 ፊኛዎችን ያፈንዱ');
    await startGame();
    expect(screen.getByText('የፈነዱ').nextSibling?.textContent).toBe('0/15');
  }, 20000);

  it('Escape pauses and resumes', async () => {
    render(<WordRain />);
    await startGame();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByText('ቆሟል')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('ቆሟል')).not.toBeInTheDocument();
  }, 20000);
});

describe('car race', () => {
  it('counts down, races and saves the result when the text is typed correctly', async () => {
    render(<CarRace />);
    await startGame();
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    await waitFor(() => expect(input.disabled).toBe(false));
    const text = (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
    expect(text.length).toBeGreaterThan(20);
    // A wrong last character does not finish the race.
    fireEvent.change(input, { target: { value: text.slice(0, -1) + 'x' } });
    expect(screen.queryByTestId('game-over')).not.toBeInTheDocument();
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 60_000);
    fireEvent.change(input, { target: { value: text } });
    expect(await screen.findByTestId('game-over')).toBeInTheDocument();
    expect(getGameBests()['car-race']?.plays).toBe(1);
  }, 20000);

  it('a win opens the next level, and Enter races it with faster rivals', async () => {
    render(<CarRace />);
    expect(screen.getByTestId('level-current').textContent).toBe('ደረጃ 1');
    await startGame();
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    await waitFor(() => expect(input.disabled).toBe(false));
    const text = (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
    const now = Date.now();
    // Type at a steady human pace, far faster than level 1's rivals.
    const spy = vi.spyOn(Date, 'now');
    for (let i = 1; i <= text.length; i++) {
      spy.mockReturnValue(now + i * 120);
      fireEvent.change(input, { target: { value: text.slice(0, i) } });
    }
    expect(await screen.findByText('ደረጃ 1ን አሸነፉ!')).toBeInTheDocument();
    expect(getLadder('car-race', 'easy').unlocked).toBe(2);
    spy.mockRestore();
    fireEvent.click(within(screen.getByTestId('game-over')).getByRole('button', { name: /ቀጣዩ ደረጃ/ }));
    await waitFor(() => expect(screen.getByTestId('level-current').textContent).toBe('ደረጃ 2'));
  }, 30000);

  it('opens the newest level and lets the player go back to an earlier one', () => {
    saveLevelRun('car-race', 'easy', 1, 30, true);
    saveLevelRun('car-race', 'easy', 2, 32, true);
    render(<CarRace />);
    expect(screen.getByTestId('level-current').textContent).toBe('ደረጃ 3');
    expect(screen.getByRole('button', { name: 'ቀጣዩ ደረጃ' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'ያለፈው ደረጃ' }));
    expect(screen.getByTestId('level-current').textContent).toBe('ደረጃ 2');
    expect(screen.getByRole('button', { name: 'ቀጣዩ ደረጃ' })).not.toBeDisabled();
  });

  it('does not save a race when the whole text arrives at once', async () => {
    render(<CarRace />);
    await startGame();
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    await waitFor(() => expect(input.disabled).toBe(false));
    const text = (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
    fireEvent.change(input, { target: { value: text } });
    expect(await screen.findByText(/አልተቀመጠም/)).toBeInTheDocument();
    expect(getGameBests()['car-race']).toBeUndefined();
  }, 20000);
});
