import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LeaderboardPage } from './LeaderboardPage';
import { RankLine } from './RankLine';
import { rankedScore, type BoardRow, type SpeedLeaderboard } from '@/lib/speedLeaderboard';
import { ServiceError, classifyError } from '@/lib/supabase/errors';
import { setOptions } from '@/lib/options';
import { saveProfileName } from '@/lib/profile';
import type { TestSettings, TypingResult } from '@/lib/typing/types';

const settings: TestSettings = { mode: 'time', duration: 60, wordCount: 25, difficulty: 'medium', language: 'amharic' };
const result = { wpm: 41.6, rawWpm: 45.2, accuracy: 96.25, consistency: 80.4, correctChars: 210, cpm: 210 } as TypingResult;

function row(rank: number, name: string, extra: Partial<BoardRow> = {}): BoardRow {
  return { rank, name, wpm: 90 - rank, raw: 95 - rank, accuracy: 97.5, consistency: 81, at: '2026-12-30T10:00:00Z', mine: false, ...extra };
}

function fakeBoard(rows: BoardRow[] = [row(1, 'Abebe')]) {
  return { available: true, submit: vi.fn(async () => {}), board: vi.fn(async () => ({ rows, size: rows.length })) } satisfies SpeedLeaderboard;
}

describe('why a leaderboard fails', () => {
  it('tells a database that is not set up apart from a stale sign-in and a lost connection', () => {
    expect(classifyError({ code: 'PGRST202', message: 'Could not find the function public.speed_board' })).toBe('not-set-up');
    expect(classifyError({ code: '42883', message: 'function does not exist' })).toBe('not-set-up');
    expect(classifyError({ message: 'Anonymous sign-ins are disabled' })).toBe('not-set-up');
    expect(classifyError({ code: 'PGRST301', message: 'JWT expired' })).toBe('session');
    expect(classifyError(new TypeError('Failed to fetch'))).toBe('offline');
    expect(classifyError({ code: 'XX000', message: 'boom' })).toBe('unknown');
  });
});

describe('leaderboard page when loading fails', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setOptions({ locale: 'en' });
  });

  it('shows that Try again really tries again, and says when it still fails', async () => {
    const board = fakeBoard();
    board.board.mockRejectedValue(new ServiceError('unknown', 'boom', 'XX000'));
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    expect(screen.getByTestId('board-failed')).toHaveTextContent('Could not load the leaderboard just now.');
    expect(screen.getByTestId('board-failed')).toHaveTextContent('Details: XX000');
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    // While it tries, the loading rows show instead of the same message.
    expect(screen.getByTestId('board-loading')).toHaveAttribute('aria-label', 'Trying again…');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    vi.useRealTimers();
    expect(board.board).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('board-failed')).toHaveTextContent('Still not loading');
  });

  it('shows this device’s best results when the shared board is not set up yet', async () => {
    const board = fakeBoard();
    board.board.mockRejectedValue(new ServiceError('not-set-up', 'Could not find the function', 'PGRST202'));
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    expect(screen.getByText(/not fully set up yet/)).toBeInTheDocument();
    expect(screen.getByText('Details: PGRST202')).toBeInTheDocument();
  });

  it('shows Google photos next to names and a letter for everyone else', async () => {
    const board = fakeBoard([row(1, 'Abebe', { avatar: 'https://lh3.googleusercontent.com/a/x' }), row(2, 'Sara')]);
    const { container } = render(<LeaderboardPage board={board} />);
    await act(async () => {});
    expect(container.querySelector('tbody img')?.getAttribute('src')).toBe('https://lh3.googleusercontent.com/a/x');
    expect(screen.getByText('S')).toBeInTheDocument();
  });
});

describe('choosing not to appear on leaderboards', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setOptions({ locale: 'en' });
  });

  it('sends nothing and says why, with a way to change it', async () => {
    saveProfileName('Selam');
    setOptions({ leaderboardVisible: false });
    const board = fakeBoard();
    render(<RankLine score={rankedScore(settings, result)} board={board} />);
    await act(async () => {});
    expect(board.submit).not.toHaveBeenCalled();
    expect(screen.getByTestId('rank-line')).toHaveTextContent('You chose not to appear on leaderboards');
    expect(screen.getByRole('link', { name: 'Change' })).toHaveAttribute('href', '/settings#leaderboards');
  });

  it('is on by default', async () => {
    saveProfileName('Selam');
    const board = fakeBoard([row(3, 'Selam', { mine: true })]);
    render(<RankLine score={rankedScore(settings, result)} board={board} />);
    await act(async () => {});
    expect(board.submit).toHaveBeenCalledTimes(1);
  });
});
