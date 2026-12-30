import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveRace } from './LiveRace';
import { memoryRaceProvider, supabaseRaceProvider } from '@/lib/race/providers';
import { roomPassage } from '@/lib/race/race';

vi.mock('@/lib/race/race', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/race/race')>();
  return { ...actual, privateRoomCode: () => 'ABCDE' };
});

const flush = () => act(async () => {});

describe('live races', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'Date', 'requestAnimationFrame'] });
    vi.setSystemTime(new Date('2026-12-30T10:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('points to the computer race while live races are not set up', async () => {
    expect(supabaseRaceProvider.available).toBe(false);
    render(<LiveRace />);
    await flush();
    expect(screen.getByTestId('race-unavailable')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'የመኪና ውድድር' })).toHaveAttribute('href', '/games/car-race');
  });

  it('asks for a name before racing', async () => {
    render(<LiveRace provider={memoryRaceProvider()} profile={{ id: 'x', name: '' }} />);
    await flush();
    fireEvent.change(screen.getByLabelText('ስምዎ'), { target: { value: 'ሰላም' } });
    fireEvent.click(screen.getByRole('button', { name: 'አስቀምጥ' }));
    expect(screen.getByTestId('race-lobby')).toBeInTheDocument();
  });

  it('races two friends in a private room from start to finish', async () => {
    const provider = memoryRaceProvider();
    const host = render(<LiveRace provider={provider} profile={{ id: 'a', name: 'አበበ' }} />);
    await flush();
    fireEvent.click(within(host.container).getByRole('button', { name: 'የግል ክፍል ፍጠር' }));
    await flush();
    expect(within(host.container).getByTestId('room-code').textContent).toBe('ABCDE');
    expect(within(host.container).getByRole('button', { name: 'ውድድሩን ጀምር' })).toBeDisabled();

    vi.advanceTimersByTime(1000);
    const guest = render(<LiveRace provider={provider} profile={{ id: 'b', name: 'ሰላም' }} />);
    await flush();
    fireEvent.change(within(guest.container).getByLabelText('Room code'), { target: { value: 'abcde' } });
    fireEvent.click(within(guest.container).getByRole('button', { name: 'ግባ' }));
    await flush();
    expect(within(guest.container).getByText(/እስኪጀምር ይጠብቁ/)).toBeInTheDocument();

    fireEvent.click(within(host.container).getByRole('button', { name: 'ውድድሩን ጀምር' }));
    await flush();
    expect(within(guest.container).getByText('ተዘጋጁ')).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(4200);
    });

    const text = roomPassage('pABCDE', 0);
    const hostBox = within(host.container).getByRole('textbox');
    expect(hostBox).not.toBeDisabled();
    // Type at a human speed: most of it, then the last letter 40 seconds in.
    fireEvent.change(hostBox, { target: { value: text.slice(0, -1) } });
    await act(async () => {
      vi.advanceTimersByTime(40_000);
    });
    fireEvent.change(hostBox, { target: { value: text } });
    await flush();

    expect(within(host.container).getByTestId('race-place').textContent).toContain('1ኛ ከ2');
    const standings = within(guest.container).getByTestId('race-standings');
    expect(standings.textContent).toContain('አበበ');
    expect(standings.textContent).toContain('እየተወዳደረ');
    expect(within(host.container).getByRole('button', { name: 'እንደገና ተወዳደሩ' })).toBeInTheDocument();
  });

  it('waits for a second racer in a quick race, then starts together', async () => {
    const provider = memoryRaceProvider();
    const one = render(<LiveRace provider={provider} profile={{ id: 'a', name: 'አበበ' }} />);
    await flush();
    fireEvent.click(within(one.container).getByRole('button', { name: 'ተወዳደር' }));
    await flush();
    await act(async () => {
      vi.advanceTimersByTime(200);
    });
    expect(within(one.container).getByTestId('race-status').textContent).toContain('ተወዳዳሪ እየጠበቅን ነው');

    // Nobody came: it moves on to the next quick race.
    await act(async () => {
      vi.advanceTimersByTime(25_000);
    });
    await flush();
    const two = render(<LiveRace provider={provider} profile={{ id: 'b', name: 'ሰላም' }} />);
    await flush();
    fireEvent.click(within(two.container).getByRole('button', { name: 'ተወዳደር' }));
    await flush();
    expect(within(one.container).getByTestId('race-status').textContent).not.toContain('ተወዳዳሪ እየጠበቅን ነው');
    await act(async () => {
      vi.advanceTimersByTime(25_000);
    });
    await flush();
    expect(within(one.container).getByRole('textbox')).not.toBeDisabled();
    expect(within(two.container).getByRole('textbox')).not.toBeDisabled();
  });
});

describe('live race states', () => {
  it('cannot start while offline, and offers a retry when the connection fails', async () => {
    const provider = memoryRaceProvider();
    const spy = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<LiveRace provider={provider} profile={{ id: 'a', name: 'አበበ' }} />);
    await act(async () => {});
    expect(screen.getByTestId('race-offline')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ተወዳደር' })).toBeDisabled();
    spy.mockReturnValue(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByTestId('race-offline')).toBeNull();

    let tries = 0;
    provider.join = async () => {
      tries++;
      throw new Error('down');
    };
    fireEvent.click(screen.getByRole('button', { name: 'የግል ክፍል ፍጠር' }));
    await act(async () => {});
    expect(screen.getByRole('alert').textContent).toContain('መገናኘት አልተቻለም');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'እንደገና ሞክር' }));
    });
    expect(tries).toBe(2);
  });
});
