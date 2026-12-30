import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Onboarding } from './Onboarding';
import { WelcomeCard } from './WelcomeCard';
import { getOnboarding, recommendedStart } from '@/lib/onboarding';
import { addHistory, getDailyGoalMinutes, getHistory } from '@/lib/storage';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

function press(input: HTMLInputElement, ch: string) {
  const event = new InputEvent('beforeinput', { data: ch, inputType: 'insertText', bubbles: true, cancelable: true });
  act(() => {
    input.dispatchEvent(event);
  });
  if (!event.defaultPrevented) fireEvent.change(input, { target: { value: input.value + ch } });
}

describe('welcome card', () => {
  it('shows to new visitors only, and goes away when dismissed', async () => {
    render(<WelcomeCard />);
    await act(async () => {});
    expect(screen.getByTestId('welcome-card')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    await act(async () => {});
    expect(screen.queryByTestId('welcome-card')).toBeNull();
    expect(getOnboarding().status).toBe('skipped');
  });

  it('does not show to people who already took a test', async () => {
    addHistory({ mode: 'time', length: 30, language: 'amharic', wpm: 20, accuracy: 95 });
    render(<WelcomeCard />);
    await act(async () => {});
    expect(screen.queryByTestId('welcome-card')).toBeNull();
  });
});

describe('setup', () => {
  it('walks through keyboard, starting speed and goal', async () => {
    push.mockClear();
    render(<Onboarding />);
    await act(async () => {});

    const tryBox = screen.getByTestId('onboarding-try') as HTMLInputElement;
    for (const ch of 'selam') press(tryBox, ch);
    expect(tryBox.value).toBe('ሰላም');
    expect(screen.getByText(/በትክክል ጽፈዋል/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ቀጥል' }));

    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    const text = (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
    fireEvent.change(input, { target: { value: text[0] } });
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 60_000);
    fireEvent.change(input, { target: { value: text } });
    await screen.findByTestId('test-results');
    vi.restoreAllMocks();
    expect(screen.getByText(/የመነሻ ፍጥነትዎ 10 ቃላት በደቂቃ/)).toBeInTheDocument();
    expect(getHistory()).toHaveLength(1);
    fireEvent.click(screen.getByTestId('placement-continue'));

    fireEvent.click(screen.getByRole('radio', { name: '15 ደቂቃ' }));
    fireEvent.click(screen.getByRole('button', { name: 'ትምህርቱን ይጀምሩ' }));
    expect(getDailyGoalMinutes()).toBe(15);
    expect(getOnboarding()).toMatchObject({ status: 'done', startWpm: 10 });
    expect(push).toHaveBeenCalledWith('/lessons');
  });

  it('can be skipped', async () => {
    push.mockClear();
    render(<Onboarding />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /ይዝለሉ/ }));
    expect(getOnboarding().status).toBe('skipped');
    expect(push).toHaveBeenCalledWith('/');
  });
});

describe('recommendation', () => {
  it('sends beginners to lessons and faster typists to the daily challenge', () => {
    expect(recommendedStart(undefined).href).toBe('/lessons');
    expect(recommendedStart(8).href).toBe('/lessons');
    expect(recommendedStart(35).href).toBe('/daily');
  });
});
