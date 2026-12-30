import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AchievementToaster } from './AchievementToaster';
import { AchievementsSection } from './AchievementsSection';
import { LevelPill } from './LevelPill';
import { addHistory } from '@/lib/storage';

describe('achievement toasts', () => {
  it('announces a badge earned after the page loaded', async () => {
    vi.useFakeTimers();
    render(<AchievementToaster />);
    await act(async () => {});
    addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 22, accuracy: 96, elapsedMs: 60000 });
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
    const toasts = screen.getAllByTestId('achievement-toast').map((t) => t.textContent);
    expect(toasts.some((t) => t?.includes('የመጀመሪያ እርምጃ'))).toBe(true);
    expect(toasts.some((t) => t?.includes('20 ቃላት በደቂቃ'))).toBe(true);
    await act(async () => {
      vi.advanceTimersByTime(7000);
    });
    expect(screen.queryByTestId('achievement-toast')).toBeNull();
  });
});

describe('level and badges', () => {
  it('shows the level in the header once a test is saved', async () => {
    render(<LevelPill />);
    await act(async () => {});
    expect(screen.queryByLabelText(/Level/)).toBeNull();
    await act(async () => {
      addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 22, accuracy: 96, elapsedMs: 60000 });
    });
    expect(screen.getByLabelText('Level 1')).toBeInTheDocument();
  });

  it('lists earned and locked badges', async () => {
    addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 22, accuracy: 96, elapsedMs: 60000 });
    render(<AchievementsSection />);
    await act(async () => {});
    expect(screen.getByLabelText('የመጀመሪያ እርምጃ: earned')).toBeInTheDocument();
    expect(screen.getByLabelText('አንድ ወር: not yet')).toBeInTheDocument();
  });
});
