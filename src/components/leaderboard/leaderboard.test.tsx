import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LeaderboardPage } from './LeaderboardPage';
import { RankLine } from './RankLine';
import { localBests, meetsRankedBar, noSpeedLeaderboard, rankCheck, rankedScore, type BoardRow, type SpeedLeaderboard } from '@/lib/speedLeaderboard';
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
  it('ranks timed 15, 30 and 60 second tests at medium and hard', () => {
    expect(rankedScore(settings, result)).toEqual({ language: 'amharic', seconds: 60, difficulty: 'medium', wpm: 42, raw: 45, accuracy: 96.25, consistency: 80.4, chars: 210 });
    for (const duration of [15, 30, 60] as const) expect(rankedScore({ ...settings, duration }, result)?.seconds).toBe(duration);
    expect(rankedScore({ ...settings, difficulty: 'hard' }, result)?.difficulty).toBe('hard');
    expect(rankCheck({ ...settings, duration: 120 }, result)).toEqual({ reason: 'duration' });
    expect(rankCheck({ ...settings, difficulty: 'easy' }, result)).toEqual({ reason: 'difficulty' });
    expect(rankCheck({ ...settings, mode: 'words' }, result)).toEqual({ reason: 'mode' });
    expect(rankCheck({ ...settings, topic: 'proverbs' }, result)).toEqual({ reason: 'topic' });
  });

  it('needs over 85% accuracy, and over 30 WPM in Amharic or 40 WPM in English', () => {
    expect(rankCheck(settings, { ...result, accuracy: 85 })).toEqual({ reason: 'accuracy' });
    expect(rankCheck(settings, { ...result, accuracy: 85.01 })).toHaveProperty('score');
    expect(rankCheck(settings, { ...result, wpm: 30 })).toEqual({ reason: 'speed' });
    expect(rankCheck(settings, { ...result, wpm: 31 })).toHaveProperty('score');
    const english = { ...settings, language: 'english' as const };
    expect(rankCheck(english, { ...result, wpm: 40 })).toEqual({ reason: 'speed' });
    expect(rankCheck(english, { ...result, wpm: 41 })).toHaveProperty('score');
    // A speed that rounds up to the minimum is still not over it.
    expect(rankCheck(english, { ...result, wpm: 40.4 })).toEqual({ reason: 'speed' });
    expect(meetsRankedBar('amharic', 31, 86)).toBe(true);
    expect(meetsRankedBar('english', 39, 99)).toBe(false);
  });

  it('lists this device’s best ranked results when there is no shared board', () => {
    addHistory({ wpm: 35, accuracy: 95, mode: 'time', length: 60, language: 'amharic', difficulty: 'medium' });
    addHistory({ wpm: 50, accuracy: 60, mode: 'time', length: 60, language: 'amharic', difficulty: 'medium' });
    addHistory({ wpm: 25, accuracy: 99, mode: 'time', length: 60, language: 'amharic', difficulty: 'medium' });
    addHistory({ wpm: 45, accuracy: 99, mode: 'time', length: 60, language: 'amharic', difficulty: 'hard' });
    addHistory({ wpm: 40, accuracy: 99, mode: 'time', length: 15, language: 'amharic', difficulty: 'medium' });
    expect(localBests({ seconds: 60, language: 'amharic', period: 'alltime', difficulty: 'medium' }).map((h) => h.wpm)).toEqual([35]);
    expect(localBests({ seconds: 60, language: 'amharic', period: 'alltime', difficulty: 'hard' }).map((h) => h.wpm)).toEqual([45]);
  });
});

describe('leaderboard page', () => {
  it('opens on Amharic, all time, 60 seconds, medium, and every filter changes the board', async () => {
    const board = fakeBoard();
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    expect(board.board).toHaveBeenLastCalledWith({ seconds: 60, language: 'amharic', period: 'alltime', difficulty: 'medium' }, 20);
    fireEvent.click(screen.getByRole('tab', { name: '30 ሰከንድ' }));
    await act(async () => {});
    expect(board.board).toHaveBeenLastCalledWith({ seconds: 30, language: 'amharic', period: 'alltime', difficulty: 'medium' }, 20);
    fireEvent.click(screen.getByRole('radio', { name: 'ከባድ' }));
    fireEvent.click(screen.getByRole('radio', { name: 'የዛሬ' }));
    fireEvent.click(screen.getByRole('radio', { name: 'English' }));
    await act(async () => {});
    expect(board.board).toHaveBeenLastCalledWith({ seconds: 30, language: 'english', period: 'daily', difficulty: 'hard' }, 20);
    // There is no easy board.
    expect(screen.queryByRole('radio', { name: 'ቀላል' })).not.toBeInTheDocument();
  });

  it('shows the top 5, See more shows the top 20, and your own place is pinned below', async () => {
    const rows = [...Array.from({ length: 20 }, (_, i) => row(i + 1, `ሰው ${i + 1}`)), row(87, 'እኔ', true)];
    render(<LeaderboardPage board={fakeBoard(rows)} />);
    await act(async () => {});
    const table = screen.getByTestId('speed-board');
    // Header, 5 places and your own row.
    expect(within(table).getAllByRole('row')).toHaveLength(7);
    expect(table.querySelector('tfoot')!.textContent).toContain('87');
    fireEvent.click(screen.getByTestId('board-more'));
    expect(within(screen.getByTestId('speed-board')).getAllByRole('row')).toHaveLength(22);
    expect(screen.getByTestId('board-more').textContent).toBe('ያነሰ አሳይ');
    fireEvent.click(screen.getByTestId('board-more'));
    expect(within(screen.getByTestId('speed-board')).getAllByRole('row')).toHaveLength(7);
  });

  it('ranks everyone who qualifies, even when only a few people have played', async () => {
    const rows = [row(1, 'ሀ'), row(2, 'ለ'), row(3, 'ሐ')];
    render(<LeaderboardPage board={fakeBoard(rows)} />);
    await act(async () => {});
    expect(within(screen.getByTestId('speed-board')).getAllByRole('row')).toHaveLength(4);
    expect(screen.queryByTestId('board-more')).not.toBeInTheDocument();
  });

  it('puts the all-time best typist on top and explains who is listed', async () => {
    const board = fakeBoard([{ ...row(1, 'አበበ'), avatar: 'https://lh3.googleusercontent.com/a/x' }, row(2, 'ሰላም')]);
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    // On the default board the spotlight reuses the board's own first place.
    expect(board.board).toHaveBeenCalledTimes(1);
    const champion = screen.getByTestId('board-champion');
    expect(champion.textContent).toContain('የምንጊዜም ምርጥ ተፃፊ');
    expect(champion.textContent).toContain('አበበ');
    expect(champion.textContent).toContain('89');
    expect(champion.querySelector('img')?.getAttribute('src')).toBe('https://lh3.googleusercontent.com/a/x');
    const rules = screen.getByTestId('board-rules').textContent ?? '';
    expect(rules).toContain('ከ85% በላይ');
    expect(rules).toContain('በአማርኛ ከ30 WPM');
    expect(rules).toContain('በእንግሊዝኛ ከ40 WPM');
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

describe('all-time best typist on other views', () => {
  it('keeps showing the 60 second medium all-time best when other filters are picked', async () => {
    const board = fakeBoard([row(1, 'አበበ')]);
    render(<LeaderboardPage board={board} />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('tab', { name: '15 ሰከንድ' }));
    await act(async () => {});
    expect(board.board).toHaveBeenCalledWith({ seconds: 60, language: 'amharic', period: 'alltime', difficulty: 'medium' }, 1);
    expect(screen.getByTestId('board-champion').textContent).toContain('60 ሰከንድ፣ መካከለኛ');
  });
});

describe('ranked or not, under a result', () => {
  it('says plainly why a result was not ranked', () => {
    const board = fakeBoard();
    const { rerender } = render(<RankLine score={null} unranked={{ reason: 'accuracy', language: 'amharic', wpm: 50, accuracy: 80.44 }} board={board} />);
    expect(screen.getByTestId('rank-line').textContent).toContain('ከ85% በላይ ትክክለኛነት ያስፈልጋል፤ የእርስዎ 80.4% ነው።');
    rerender(<RankLine score={null} unranked={{ reason: 'speed', language: 'english', wpm: 33.2, accuracy: 95 }} board={board} />);
    expect(screen.getByTestId('rank-line').textContent).toContain('ከ40 WPM በላይ ያስፈልጋል፤ የእርስዎ 33 ነው።');
    rerender(<RankLine score={null} unranked={{ reason: 'difficulty', language: 'english', wpm: 60, accuracy: 95 }} board={board} />);
    expect(screen.getByTestId('rank-line').textContent).toContain('መካከለኛ እና ከባድ');
    expect(screen.getByTestId('rank-line').getAttribute('data-ranked')).toBe('false');
    expect(board.submit).not.toHaveBeenCalled();
  });

  it('shows the all-time rank on the board the result was sent to', async () => {
    saveProfileName('ሰላም');
    const board = fakeBoard([row(2, 'ሰላም', true)]);
    const score = rankedScore({ ...settings, duration: 30, difficulty: 'hard' }, result)!;
    render(<RankLine score={score} board={board} />);
    await act(async () => {});
    expect(board.submit).toHaveBeenCalledWith(expect.objectContaining({ seconds: 30, difficulty: 'hard' }), 'ሰላም');
    expect(board.board).toHaveBeenCalledWith({ language: 'amharic', seconds: 30, period: 'alltime', difficulty: 'hard' }, 1);
    expect(screen.getByTestId('rank-line').textContent).toContain('የምንጊዜም ደረጃዎ #2');
    expect(screen.getByRole('link', { name: 'ሰንጠረዡን ይመልከቱ' }).getAttribute('href')).toBe('/leaderboard?seconds=30&language=amharic&difficulty=hard&period=alltime');
  });

  it('says why a save failed, with its code, and can send it again', async () => {
    saveProfileName('ሰላም');
    const board = fakeBoard([row(4, 'ሰላም', true)]);
    board.submit.mockRejectedValueOnce(Object.assign(new Error('below the ranking bar'), { code: 'P0001' }));
    render(<RankLine score={rankedScore(settings, result)} board={board} />);
    await act(async () => {});
    const line = screen.getByTestId('rank-line').textContent ?? '';
    expect(line).toContain('አገልጋዩ ውጤቱን አልተቀበለም');
    expect(line).toContain('P0001');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'እንደገና ላክ' }));
    });
    expect(board.submit).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('rank-line').textContent).toContain('#4');
  });
});
