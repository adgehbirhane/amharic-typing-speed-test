import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressDashboard, movingAverage } from './ProgressDashboard';
import { DailyChallenge } from './DailyChallenge';
import { WeakLetterPractice } from './WeakLetterPractice';
import { HabitStrip } from './HabitStrip';
import { addHistory, getHistory, recordActivity, recordCharStats, saveGameResult } from '@/lib/storage';
import { dailyLeaderboard } from '@/lib/dailyLeaderboard';

function passage(): string {
  return (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
}

describe('moving average', () => {
  it('averages the last values', () => {
    expect(movingAverage([10, 20, 30], 2)).toEqual([10, 15, 25]);
  });
});

describe('progress page', () => {
  it('shows a friendly empty state', async () => {
    render(<ProgressDashboard />);
    await act(async () => {});
    expect(screen.getByText(/ገና ምንም ውጤት የለም/)).toBeInTheDocument();
  });

  it('shows bests, trend, weak letters and game scores', async () => {
    for (let i = 0; i < 12; i++) {
      addHistory({ wpm: 20 + i, accuracy: 90 + (i % 5), mode: 'time', length: 30, language: 'amharic' });
    }
    for (let i = 0; i < 8; i++) recordCharStats('amharic', 'ጨው', 'ቸው', new Set());
    recordActivity(600);
    saveGameResult('word-rain', { score: 777, wpm: 18, accuracy: 93 });
    render(<ProgressDashboard />);
    await act(async () => {});
    expect(screen.getAllByText('31').length).toBeGreaterThan(0); // best WPM
    expect(screen.getByRole('img', { name: /WPM and accuracy/ })).toBeInTheDocument();
    expect(screen.getByText('ጨ')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'እነዚህን ፊደላት ተለማመድ' })).toHaveAttribute('href', '/practice');
    fireEvent.click(screen.getByRole('tab', { name: 'ክብረ ወሰኖችና ታሪክ' }));
    expect(screen.getByText('777')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'ክብረ ወሰኖችና ታሪክ' })).toHaveAttribute('aria-selected', 'true');
  });

  it('opens the badges tab from a link, and moves between tabs with the arrow keys', async () => {
    window.history.replaceState(null, '', '/progress#achievements');
    render(<ProgressDashboard />);
    await act(async () => {});
    const badges = screen.getByRole('tab', { name: 'ደረጃና ባጆች' });
    expect(badges).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(badges, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'አጠቃላይ' })).toHaveAttribute('aria-selected', 'true');
    window.history.replaceState(null, '', '/');
  });

  it('changes the daily goal', async () => {
    render(<ProgressDashboard />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('radio', { name: '15' }));
    await act(async () => {});
    expect(screen.getByText(/\/ 15 ደቂቃ/)).toBeInTheDocument();
  });
});

describe('habit strip', () => {
  it('shows streak and today’s minutes', async () => {
    recordActivity(180);
    render(<HabitStrip />);
    await act(async () => {});
    expect(screen.getByTestId('habit-strip').textContent).toContain('1 ቀን በተከታታይ');
    expect(screen.getByTestId('habit-strip').querySelector('.ai-flame')).not.toBeNull();
    expect(screen.getByTestId('habit-strip').textContent).toContain('3/10');
  });
});

describe('daily challenge', () => {
  it('records the first real attempt as official, then later ones as practice', async () => {
    render(<DailyChallenge />);
    await act(async () => {});
    const text = passage();
    expect(text.length).toBeGreaterThan(40);
    const input = () => screen.getByTestId('typing-input');

    // The whole passage at once is bulk text: refused, and it does not use up the official try.
    fireEvent.change(input(), { target: { value: text } });
    expect(await screen.findByText(/አልተቀመጠም/)).toBeInTheDocument();
    expect(await dailyLeaderboard.history()).toHaveLength(0);
    expect(getHistory()).toHaveLength(0);

    const typeAtHumanSpeed = async (fromResults = true) => {
      if (fromResults) fireEvent.click(screen.getByRole('button', { name: 'ይህንኑ እንደገና' }));
      await waitFor(() => expect(passage()).toBe(text));
      fireEvent.change(input(), { target: { value: text[0] } });
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now + 60_000);
      fireEvent.change(input(), { target: { value: text } });
      await screen.findByTestId('test-results');
      vi.restoreAllMocks();
    };

    await typeAtHumanSpeed();
    expect(screen.getByText(/ይህ የዛሬው ይፋዊ ውጤትዎ ነው/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'አጋራ' })).toBeInTheDocument();
    await waitFor(async () => expect((await dailyLeaderboard.history()).length).toBe(1));
    expect(getHistory()[0].mode).toBe('daily');

    // There is one passage a day, so the results offer no "next test", and Escape repeats it.
    expect(screen.queryByRole('button', { name: 'ቀጣይ ፈተና' })).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByTestId('test-results')).not.toBeInTheDocument());

    await typeAtHumanSpeed(false);
    expect(await screen.findByText(/ልምምድ ነበር/)).toBeInTheDocument();
  });
});

describe('weak-letter practice', () => {
  it('explains when there is no data yet', async () => {
    render(<WeakLetterPractice />);
    await act(async () => {});
    expect(screen.getByText(/በቂ መረጃ የለም/)).toBeInTheDocument();
  });

  it('builds the practice text around the weak letters', async () => {
    for (let i = 0; i < 8; i++) recordCharStats('amharic', 'ጨው', 'ቸው', new Set());
    render(<WeakLetterPractice />);
    await act(async () => {});
    expect(screen.getByLabelText('Letters in this practice').textContent).toContain('ጨ');
    const words = passage().split(' ');
    expect(words.filter((w) => w.includes('ጨ') || /[ጨ-ጯ]/.test(w)).length).toBeGreaterThan(3);
  });
});

describe('letter map', () => {
  it('shows which letters are slow, and switches to the keyboard view', async () => {
    for (let i = 0; i < 6; i++) {
      recordCharStats('amharic', 'ሰላምጨ', 'ሰላምጨ', new Set(), new Map([[0, 300], [1, 300], [2, 300], [3, 900]]));
    }
    render(<ProgressDashboard />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('tab', { name: 'የፊደል ካርታ' }));
    const map = screen.getByTestId('key-heatmap');
    expect(within(map).getByRole('gridcell', { name: /ጨ: በአማካይ 0.90 ሰከንድ/ })).toBeInTheDocument();
    expect(within(map).getByText('ጨ', { selector: 'span' })).toBeInTheDocument();
    fireEvent.click(within(map).getByRole('radio', { name: 'ኪቦርድ' }));
    expect(within(map).getByRole('grid', { name: 'Keyboard map' })).toBeInTheDocument();
    fireEvent.click(within(map).getByRole('radio', { name: 'ትክክለኛነት' }));
    expect(within(map).getByRole('gridcell', { name: /^s: 0% ስህተት/ })).toBeInTheDocument();
  });
});
