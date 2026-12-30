import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CarRace, correctPrefix, finishPlace, racerProgress, BOTS } from './CarRace';
import { GamesHub } from './GamesHub';
import { WordRain } from './WordRain';
import { BalloonPop } from './BalloonPop';
import { TypingDefense } from './TypingDefense';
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

describe('games hub', () => {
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
