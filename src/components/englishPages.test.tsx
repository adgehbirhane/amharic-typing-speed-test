import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { setOptions } from '@/lib/options';
import { GamesHub } from '@/components/games/GamesHub';
import { LeaderboardPage } from '@/components/leaderboard/LeaderboardPage';
import { AccountPage } from '@/components/account/AccountPage';
import { ProgressDashboard } from '@/components/progress/ProgressDashboard';
import { AboutContent } from '@/components/about/AboutContent';
import { Header } from '@/components/Header';
import { ThemeProvider } from '@/components/ThemeProvider';
import { noSpeedLeaderboard } from '@/lib/speedLeaderboard';

const ETHIOPIC = /[\u1200-\u139f]/;

describe('pages in English', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setOptions({ locale: 'en' });
  });

  it.each([
    ['games', () => <GamesHub />],
    ['leaderboard', () => <LeaderboardPage board={noSpeedLeaderboard} />],
    ['account', () => <AccountPage />],
    ['progress', () => <ProgressDashboard />],
  ])('shows the %s page with no Amharic text', (_name, page) => {
    const { container } = render(page());
    // Decorative drawings (hidden from screen readers) may use fidel as pictures.
    const visible = container.cloneNode(true) as HTMLElement;
    visible.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
    expect(visible.textContent).not.toMatch(ETHIOPIC);
  });

  it('keeps only Amharic examples on the about page', () => {
    const { container } = render(<AboutContent />);
    const leftover = (container.textContent ?? '').match(/[\u1200-\u139f]+/g) ?? [];
    // Only the examples of Amharic letters stay (s + e = ሰ, ል on the way to ሉ).
    expect(leftover.filter((w) => !['ሰ', 'ል', 'ሉ'].includes(w))).toEqual([]);
  });

  it('switches the header to English and back with one press', () => {
    render(
      <ThemeProvider>
        <Header />
      </ThemeProvider>,
    );
    expect(screen.getAllByText('Leaderboard').length).toBeGreaterThan(0);
    act(() => screen.getByTestId('account-menu-button').click());
    act(() => screen.getByRole('radio', { name: 'አማርኛ' }).click());
    expect(screen.getAllByText('ሰንጠረዥ').length).toBeGreaterThan(0);
    expect(document.documentElement.getAttribute('lang')).not.toBe('en');
  });
});

describe('footer', () => {
  it('shows a plain copyright line and no maker credit in either language', async () => {
    const { Footer } = await import('@/components/Footer');
    for (const locale of ['am', 'en'] as const) {
      setOptions({ locale });
      const { container, unmount } = render(<Footer />);
      expect(container.textContent).toContain(`© ${new Date().getFullYear()}`);
      expect(container.textContent).not.toMatch(/Belay|Netlify|የተሰራ|Made by/i);
      unmount();
    }
  });
});
