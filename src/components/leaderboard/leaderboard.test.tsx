import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LeaderboardPage } from './LeaderboardPage';
import { RankLine } from './RankLine';
import { localBests, noSpeedLeaderboard, rankedScore, type BoardRow, type SpeedLeaderboard } from '@/lib/speedLeaderboard';
import { addHistory } from '@/lib/storage';
import { saveProfileName } from '@/lib/profile';
import { pendingScores } from '@/lib/offlineQueue';
import type { TestSettings, TypingResult } from '@/lib/typing/types';

const settings: TestSettings = { mode: 'time', duration: 60, wordCount: 25, difficulty: 'medium', language: 'amharic' };
const result = { wpm: 41.6, rawWpm: 45.2, accuracy: 96.25, consistency: 80.4, correctChars: 210, cpm: 210 } as TypingResult;

function row(rank: number, name: string, mine = false): BoardRow {
  return { rank, name, wpm: 90 - rank, raw: 95 - rank, accuracy: 97.5, consistency: 81, at: '2026-12-30T10:00:00Z', mine };
}

function fakeBoard(rows: BoardRow[] = [row(1, 'አበበ'), row(2, 'ሰላም')]): SpeedLeaderboard & { submit: ReturnType<typeof vi.fn>; board: ReturnType<typeof vi.fn> } {
  return { available: true, submit: vi.fn(async () => {}), board: vi.fn(async () => ({ rows, size: rows.length })) };
}

describe('which results are ranked', () => {
  it('ranks 15 and 60 second tests at the default difficulty with 75% accuracy', () => {
    expect(rankedScore(settings, result)).toEqual({ language: 'amharic', seconds: 60, wpm: 42, raw: 45, accuracy: 96.25, consistency: 80.4, chars: 210 });
    expect(rankedScore({ ...settings, duration: 30 }, result)).toBeNull();
    expect(rankedScore({ ...settings, difficulty: 'hard' }, result)).toBeNull();
    expect(rankedScore({ ...settings, mode: 'words' }, result)).toBeNull();
    expect(rankedScore({ ...settings, topic: 'proverbs' }, result)).toBeNull();
    expect(rankedScore(settings, { ...result, accuracy: 70 })).toBeNull();
  });

  it('lists this device’s best ranked results when there is no shared board', () => {
    addHistory({ wpm: 30, accuracy: 95, mode: 'time', length: 60, language: 'amharic', difficulty: 'medium' });
    addHistory({ wpm: 50, accuracy: 60, mode: 'time', length: 60, language: 'amharic', difficulty: 'medium' });
    addHistory({ wpm: 40, accuracy: 99, mode: 'time', length: 15, language: 'amharic', difficulty: 'medium' });
    expect(localBests({ seconds: 60, language: 'amharic', period: 'alltime' }).map((h) => h.wpm)).toEqual([30]);
  });
});

describe('leaderboard page', () => {
  it('shows the board with the person’s own rank pinned under the top 50', async () => {
    const rows = [...Array.from({ length: 50 }, (_, i) => row(i + 1, `ሰው ${i + 1}`)), row(87, 'እኔ', true)];
    const board = fakeBoard(rows);
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    const table = screen.getByTestId('speed-board');
    expect(within(table).getAllByRole('row')).toHaveLength(52);
    const foot = table.querySelector('tfoot')!;
    expect(foot.textContent).toContain('87');
    expect(foot.textContent).toContain('(እርስዎ)');
    expect(board.board).toHaveBeenLastCalledWith({ seconds: 60, language: 'amharic', period: 'daily' }, 50);

    fireEvent.click(screen.getByRole('tab', { name: '15 ሰከንድ' }));
    fireEvent.click(screen.getByRole('radio', { name: 'የምንጊዜም' }));
    await act(async () => {});
    expect(board.board).toHaveBeenLastCalledWith({ seconds: 15, language: 'amharic', period: 'alltime' }, 50);
  });

  it('offers a retry when the board does not load, and a first result when it is empty', async () => {
    const board = fakeBoard([]);
    board.board.mockRejectedValueOnce(new Error('down'));
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    expect(screen.getByRole('alert').textContent).toContain('መጫን አልተቻለም');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'እንደገና ሞክር' }));
    });
    expect(screen.getByText('እስካሁን ምንም ውጤት የለም። የመጀመሪያው ይሁኑ!')).toBeInTheDocument();
  });

  it('falls back to this device’s results without a shared board', async () => {
    render(<LeaderboardPage board={noSpeedLeaderboard} />);
    await act(async () => {});
    expect(screen.getByText(/የጋራ ሰንጠረዡ ገና አልተከፈተም/)).toBeInTheDocument();
  });
});

describe('rank under a result', () => {
  it('asks for a name first, and sends nothing without one', async () => {
    const board = fakeBoard();
    render(<RankLine score={rankedScore(settings, result)} board={board} />);
    await act(async () => {});
    expect(screen.getByTestId('rank-line').textContent).toContain('ስም አስገብተው ይቀላቀሉ');
    expect(board.submit).not.toHaveBeenCalled();
  });

  it('sends the result once and shows today’s rank', async () => {
    saveProfileName('ሰላም');
    const board = fakeBoard([row(3, 'ሰላም', true)]);
    const score = rankedScore(settings, result);
    const { rerender } = render(<RankLine score={score} board={board} />);
    await act(async () => {});
    rerender(<RankLine score={rankedScore(settings, result)} board={board} />);
    await act(async () => {});
    expect(board.submit).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('rank-line').textContent).toContain('#3');
  });

  it('keeps a result finished offline and says it will be sent later', async () => {
    saveProfileName('ሰላም');
    const board = fakeBoard();
    const spy = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<RankLine score={rankedScore(settings, result)} board={board} />);
    await act(async () => {});
    expect(board.submit).not.toHaveBeenCalled();
    expect(screen.getByTestId('rank-line').textContent).toContain('ሲገናኙ ወደ ሰንጠረዡ ይላካል');
    expect(pendingScores()).toHaveLength(1);
    spy.mockRestore();
  });
});
