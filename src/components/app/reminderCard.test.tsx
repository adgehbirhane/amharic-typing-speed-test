import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ReminderCard } from './AppCards';

const mocks = vi.hoisted(() => ({ enable: vi.fn(), disable: vi.fn() }));

vi.mock('@/lib/reminders/provider', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/reminders/provider')>();
  return { ...actual, reminderProvider: () => ({ ...actual.noReminderProvider, available: true }) };
});
vi.mock('@/lib/reminders/reminders', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/reminders/reminders')>();
  return { ...actual, remindersSupported: () => true, enableReminder: mocks.enable, disableReminder: mocks.disable };
});

describe('daily reminder card', () => {
  it('shows progress while turning on, then the result', async () => {
    let finish: (v: 'on' | 'denied') => void = () => {};
    mocks.enable.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(<ReminderCard />);
    await act(async () => {});
    expect(screen.getByTestId('reminder-state').textContent).toBe('ጠፍቷል');
    fireEvent.click(screen.getByRole('button', { name: 'አብራ' }));
    expect(screen.getByRole('button', { name: 'እየበራ…' })).toBeDisabled();
    await act(async () => finish('denied'));
    expect(screen.getByTestId('reminder-message').textContent).toContain('ማሳወቂያ አልተፈቀደም');
    expect(screen.getByTestId('reminder-message').className).toContain('text-error');
  });

  it('waits for the internet before changing anything', async () => {
    render(<ReminderCard />);
    await act(async () => {});
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await act(async () => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByRole('button', { name: 'አብራ' })).toBeDisabled();
    expect(screen.getByTestId('reminder-message').textContent).toContain('ከኢንተርኔት ጋር ሲገናኙ');
  });
});
