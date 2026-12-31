import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HeritageJourney } from './HeritageJourney';
import { simienHeight, SHOTS, MODELS } from './models';
import { HERITAGE_SITES, getJourneyProgress } from '@/lib/games/heritage';
import { getGameBests } from '@/lib/storage';
import { GamesHub } from '../GamesHub';

async function wait(ms: number) {
  for (let t = 0; t < ms; t += 100) {
    await act(() => new Promise((r) => setTimeout(r, 100)));
  }
}

describe('heritage 3D models', () => {
  it('has a model and camera path for every place', () => {
    for (const site of HERITAGE_SITES) {
      expect(MODELS[site.id]).toBeTypeOf('function');
      const shot = SHOTS[site.id];
      expect(shot.to.radius).toBeLessThan(shot.from.radius);
    }
  });

  it('shapes the Simien land as a high tableland over a valley, flat at the rim', () => {
    expect(simienHeight(0, -4)).toBeGreaterThan(3.5);
    expect(simienHeight(0, 5)).toBeLessThan(1.6);
    expect(simienHeight(9.5, 0)).toBe(0);
    for (let x = -9; x <= 9; x += 1.5) for (let z = -9; z <= 9; z += 1.5) expect(Number.isFinite(simienHeight(x, z))).toBe(true);
  });
});

describe('heritage journey game', () => {
  beforeEach(() => window.localStorage.clear());

  it('shows the journey with only the first place open, and a 2D card where 3D is not available', async () => {
    render(<HeritageJourney />);
    await act(async () => {});
    const map = screen.getByTestId('journey-map');
    const stops = map.querySelectorAll('button');
    expect(stops).toHaveLength(8);
    expect(stops[0]).not.toBeDisabled();
    expect(stops[1]).toBeDisabled();
    expect(screen.getByTestId('heritage-poster')).toBeInTheDocument();
    expect(screen.getAllByText('አክሱም').length).toBeGreaterThan(0);
  });

  it('types a place to the end, earns a stamp and opens the next place', async () => {
    render(<HeritageJourney />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /ጀምር/ }));
    await wait(3200);
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    await waitFor(() => expect(input.disabled).toBe(false));
    const text = (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
    expect(text).toBe(HERITAGE_SITES[0].facts.am[0]);
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 60_000);
    fireEvent.change(input, { target: { value: text } });
    expect(await screen.findByTestId('game-over')).toBeInTheDocument();
    expect(getJourneyProgress().aksum?.stars).toBeGreaterThan(0);
    expect(getGameBests()['heritage-journey']?.plays).toBe(1);
    expect(screen.getByText(/ሰሜን ተራሮች ተከፍቷል/)).toBeInTheDocument();
    expect(screen.getByTestId('journey-map').querySelectorAll('button')[1]).not.toBeDisabled();
    vi.restoreAllMocks();
  }, 20000);

  it('is listed first on the games page with a 3D badge', () => {
    render(<GamesHub />);
    expect(screen.getByRole('link', { name: /የቅርስ ጉዞ/ })).toHaveAttribute('href', '/games/heritage-journey');
    expect(screen.getByLabelText('3D game')).toBeInTheDocument();
  });
});
