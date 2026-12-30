import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InstallAppCard, ReminderCard } from './AppCards';
import manifest from '@/app/manifest';
import { noReminderProvider, reminderProvider } from '@/lib/reminders/provider';
import { enableReminder, getReminderSetting } from '@/lib/reminders/reminders';

describe('install as an app', () => {
  it('has a manifest with app icons, including a maskable one', () => {
    const m = manifest();
    expect(m.display).toBe('standalone');
    expect(m.icons?.some((i) => i.purpose === 'maskable')).toBe(true);
    expect(m.start_url).toBe('/');
  });

  it('offers installing when the browser allows it, and hides otherwise', async () => {
    const { container } = render(<InstallAppCard />);
    await act(async () => {});
    expect(container.textContent).toBe('');
    const prompt = Object.assign(new Event('beforeinstallprompt'), {
      prompt: () => Promise.resolve(),
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    await act(async () => {
      window.dispatchEvent(prompt);
    });
    expect(screen.getByTestId('install-card')).toBeInTheDocument();
    await act(async () => {
      screen.getByRole('button', { name: /ጫን/ }).click();
    });
    expect(screen.queryByTestId('install-card')).toBeNull();
  });
});

describe('reminders', () => {
  it('stay off until the reminder service is set up', async () => {
    expect(reminderProvider().available).toBe(false);
    const { container } = render(<ReminderCard />);
    await act(async () => {});
    expect(container.textContent).toBe('');
    expect(await enableReminder(19, noReminderProvider)).toBe('unavailable');
    expect(getReminderSetting()).toEqual({ enabled: false, hour: 19 });
  });
});
