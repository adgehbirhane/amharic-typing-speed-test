import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HeritageJourney } from './HeritageJourney';
import { simienHeight, MODELS } from './models';
import { WALKS, konsoHeight } from './walks';
import { viewAt, walkCurve } from './HeritageScene';
import { HERITAGE_SITES, getJourneyProgress } from '@/lib/games/heritage';
import { getGameBests } from '@/lib/storage';
import { GamesHub } from '../GamesHub';

async function wait(ms: number) {
  for (let t = 0; t < ms; t += 100) {
    await act(() => new Promise((r) => setTimeout(r, 100)));
  }
}

describe('heritage 3D models', () => {
  it('has a model and a walking route with three landmarks in order for every place', () => {
    for (const site of HERITAGE_SITES) {
      expect(MODELS[site.id]).toBeTypeOf('function');
      const walk = WALKS[site.id];
      expect(walk.points.length).toBeGreaterThanOrEqual(5);
      expect(walk.landmarks).toHaveLength(3);
      const ats = walk.landmarks.map((l) => l.at);
      expect([...ats].sort()).toEqual(ats);
      expect(ats[2]).toBeLessThan(1);
    }
  });

  it('moves the visitor forward with typing and keeps their eyes above the ground', () => {
    for (const site of HERITAGE_SITES) {
      const walk = WALKS[site.id];
      const curve = walkCurve(walk);
      let last = -1;
      let travelled = 0;
      let previous = viewAt(walk, curve, 0).position;
      for (let u = 0; u <= 1.0001; u += 0.05) {
        const view = viewAt(walk, curve, u);
        for (const v of [view.position, view.target]) expect(Number.isFinite(v.x + v.y + v.z)).toBe(true);
        if (walk.ground) expect(view.position.y).toBeGreaterThan(walk.ground(view.position.x, view.position.z));
        expect(view.reached).toBeGreaterThanOrEqual(last);
        last = view.reached;
        travelled += view.position.distanceTo(previous);
        previous = view.position;
      }
      expect(last).toBe(2);
      expect(travelled).toBeGreaterThan(8);
    }
  });

  it('takes the visitor down into the Lalibela trench and through the door of Bete Giyorgis', () => {
    const walk = WALKS.lalibela;
    const end = viewAt(walk, walkCurve(walk), 1).position;
    expect(end.y).toBeLessThan(-1.5);
    expect(Math.abs(end.x)).toBeLessThan(0.8);
    expect(end.z).toBeLessThan(2.6);
  });

  it('climbs the Konso terraces to the town on top', () => {
    const walk = WALKS.konso;
    const curve = walkCurve(walk);
    expect(viewAt(walk, curve, 0).position.y).toBeLessThan(1);
    expect(viewAt(walk, curve, 1).position.y).toBeGreaterThan(konsoHeight(0, 0));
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
    // Without 3D, the landmarks are still counted from the typing.
    const marks = screen.getByRole('list', { name: 'የተጎበኙ ምልክቶች' }).querySelectorAll('li.bg-main');
    expect(marks).toHaveLength(3);
    expect(screen.getByTestId('journey-map').querySelectorAll('button')[1]).not.toBeDisabled();
    expect(screen.getByText(/አክሱምን አልፈዋል/)).toBeInTheDocument();
    // The next place starts by itself after a short countdown, which the person can hold.
    expect(screen.getByTestId('heritage-advance')).toHaveTextContent('ሰሜን ተራሮች በ6 ሰከንድ ይጀምራል');
    fireEvent.click(screen.getByTestId('heritage-advance-toggle'));
    await wait(1200);
    expect(screen.getByTestId('heritage-advance')).toHaveTextContent('ቀጣዩ ቦታ: ሰሜን ተራሮች');
    fireEvent.click(screen.getByTestId('heritage-advance-toggle'));
    await wait(6300);
    expect(screen.queryByTestId('game-over')).not.toBeInTheDocument();
    expect(screen.getAllByText('ሰሜን ተራሮች').length).toBeGreaterThan(0);
    vi.restoreAllMocks();
  }, 30000);

  it('says what was missing after a slow run and offers a retry, without opening the next place', async () => {
    render(<HeritageJourney />);
    await act(async () => {});
    expect(screen.getByTestId('heritage-goal')).toHaveTextContent('WPM');
    fireEvent.click(screen.getByRole('button', { name: /ጀምር/ }));
    await wait(3200);
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    await waitFor(() => expect(input.disabled).toBe(false));
    const text = (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 30 * 60_000);
    fireEvent.change(input, { target: { value: text } });
    expect(await screen.findByTestId('game-over')).toBeInTheDocument();
    expect(screen.getByText('ገና አላለፉም')).toBeInTheDocument();
    expect(screen.getByText(/ለማለፍ .* WPM እና .*% ትክክለኛነት ያስፈልጋል፤/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /እንደገና ሞክር/ })).toBeInTheDocument();
    expect(screen.queryByTestId('heritage-advance')).not.toBeInTheDocument();
    expect(getJourneyProgress().aksum?.stars ?? 0).toBe(0);
    expect(screen.getByTestId('journey-map').querySelectorAll('button')[1]).toBeDisabled();
    vi.restoreAllMocks();
  }, 20000);

  it('leads the games page, above live races, with the other games after it', () => {
    render(<GamesHub />);
    const featured = screen.getByTestId('featured-game');
    expect(featured).toHaveAttribute('href', '/games/heritage-journey');
    const live = screen.getByTestId('live-race-link');
    expect(featured.compareDocumentPosition(live) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const names = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(names).toEqual(['የመኪና ውድድር', 'ምሽጉን ጠብቅ', 'የቃላት ዝናብ', 'ፊኛ ማፈንዳት']);
  });

  it('fills the screen with the F key or the button, and Esc leaves fullscreen without quitting', async () => {
    render(<HeritageJourney />);
    await act(async () => {});
    const game = screen.getByTestId('heritage-game');
    expect(game).not.toHaveClass('heritage-immersive');
    await act(async () => {
      fireEvent.keyDown(window, { key: 'f' });
    });
    expect(game).toHaveClass('heritage-immersive');
    await act(async () => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });
    expect(game).not.toHaveClass('heritage-immersive');
    expect(screen.getByTestId('game-ready')).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByTestId('heritage-fullscreen'));
    });
    expect(game).toHaveClass('heritage-immersive');
    expect(screen.getByTestId('heritage-fullscreen')).toHaveAttribute('aria-pressed', 'true');
  });

  it('plays edge to edge in fullscreen, with settings on the start card and a way to leave', async () => {
    render(<HeritageJourney />);
    await act(async () => {});
    await act(async () => {
      fireEvent.click(screen.getByTestId('heritage-fullscreen'));
    });
    // The page's header and the journey map step aside; the game fills the screen.
    expect(screen.getByTestId('game-immersive')).toBeInTheDocument();
    expect(screen.queryByTestId('journey-map')).not.toBeInTheDocument();
    expect(screen.getByTestId('heritage-stage').className).toContain('h-full');
    // The start screen is a card over the game and still lets you pick difficulty and language.
    const ready = screen.getByTestId('game-ready');
    expect(ready.querySelector('[role="radiogroup"]')).not.toBeNull();
    // Without the browser's own fullscreen (as on iPhone), a short line says how to leave.
    expect(screen.getByTestId('fullscreen-hint')).toHaveTextContent('Esc');
    // During the walk, a stop button is on the picture.
    fireEvent.click(screen.getByRole('button', { name: /ጀምር/ }));
    expect(screen.getByTestId('heritage-quit')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('heritage-quit'));
    expect(screen.getByTestId('game-ready')).toBeInTheDocument();
  });

  it('starts in the newest round once every place is stamped, and lets you go back to earlier rounds', async () => {
    window.localStorage.setItem(
      'amharic-typing-heritage',
      JSON.stringify(Object.fromEntries(HERITAGE_SITES.map((site) => [site.id, { stars: 2, bestWpm: 30, plays: 1 }]))),
    );
    render(<HeritageJourney />);
    await act(async () => {});
    const rounds = screen.getByTestId('journey-rounds');
    expect(within(rounds).getByRole('button', { name: /ዙር 2/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('heritage-round')).toHaveTextContent('ዙር 2');
    expect(rounds).toHaveTextContent('15%');
    // Round 2 starts again at the first place, with its stars empty.
    expect(screen.getByTestId('journey-map').querySelectorAll('button')[1]).toBeDisabled();
    fireEvent.click(within(rounds).getByRole('button', { name: /ዙር 1/ }));
    expect(screen.queryByTestId('heritage-round')).not.toBeInTheDocument();
    expect(screen.getByTestId('journey-map').querySelectorAll('button')[7]).not.toBeDisabled();
    expect(screen.getByTestId('heritage-goal')).toHaveTextContent('30 WPM');
  });
});
