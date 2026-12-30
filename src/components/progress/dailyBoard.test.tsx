import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DailyBoard } from './DailyBoard';
import { noSharedLeaderboard, type SharedLeaderboard } from '@/lib/sharedLeaderboard';
import { getProfile } from '@/lib/profile';

const today = { day: '2026-12-30', wpm: 42, accuracy: 97, bestWpm: 42, attempts: 1, at: 0, elapsedMs: 60_000, chars: 160 };

function fakeBoard(): SharedLeaderboard & { submit: ReturnType<typeof vi.fn> } {
  const rows: { name: string; wpm: number; accuracy: number; mine: boolean }[] = [{ name: 'አበበ', wpm: 55, accuracy: 99, mine: false }];
  return {
    available: true,
    submit: vi.fn(async (_day: string, score: { wpm: number; accuracy: number }, name: string) => {
      rows.push({ name, wpm: score.wpm, accuracy: score.accuracy, mine: true });
    }),
    top: async () => [...rows].sort((a, b) => b.wpm - a.wpm),
  };
}

describe('shared daily leaderboard', () => {
  it('is hidden when no server is set up', async () => {
    const { container } = render(<DailyBoard day="2026-12-30" today={today} board={noSharedLeaderboard} />);
    await act(async () => {});
    expect(container.textContent).toBe('');
  });

  it('asks for a name once, then sends the official score and ranks it', async () => {
    const board = fakeBoard();
    render(<DailyBoard day="2026-12-30" today={today} board={board} />);
    await act(async () => {});
    expect(board.submit).not.toHaveBeenCalled();
    expect(screen.getByText('አበበ')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/ስምዎ/), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('button', { name: 'አስቀምጥ' }));
    expect(screen.getByText(/ከ2 እስከ 20/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/ስምዎ/), { target: { value: '  ሰላም  ' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'አስቀምጥ' }));
    });
    expect(board.submit).toHaveBeenCalledWith('2026-12-30', { wpm: 42, accuracy: 97, elapsedMs: 60_000, chars: 160 }, 'ሰላም');
    expect(getProfile().name).toBe('ሰላም');
    const rows = screen.getAllByRole('listitem');
    expect(rows[1].textContent).toContain('ሰላም (እርስዎ)');
    expect(screen.queryByLabelText(/ስምዎ/)).toBeNull();
  });
});

describe('shared daily leaderboard states', () => {
  it('shows a loading list, then lets the person retry after a failure', async () => {
    let fail = true;
    const board: SharedLeaderboard = {
      available: true,
      submit: async () => {},
      top: async () => {
        if (fail) throw new Error('down');
        return [{ name: 'አበበ', wpm: 50, accuracy: 98, mine: false }];
      },
    };
    render(<DailyBoard day="2026-12-30" today={null} board={board} />);
    expect(screen.getByTestId('daily-board-loading')).toBeInTheDocument();
    await act(async () => {});
    expect(screen.getByRole('alert').textContent).toContain('መጫን አልተቻለም');
    fail = false;
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'እንደገና ሞክር' }));
    });
    expect(screen.getByText('አበበ')).toBeInTheDocument();
  });
});
