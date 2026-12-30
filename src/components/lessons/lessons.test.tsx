import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LessonPlayer } from './LessonPlayer';
import { getLessonState, LADDER, saveLessonState } from '@/lib/lessons';
import { getHistory } from '@/lib/storage';

function passage(): string {
  return (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
}

async function typeRound(ms: number, text = passage()) {
  const input = screen.getByTestId('typing-input') as HTMLInputElement;
  fireEvent.change(input, { target: { value: text[0] } });
  const now = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(now + ms);
  fireEvent.change(input, { target: { value: text } });
  await screen.findByTestId('test-results');
  vi.restoreAllMocks();
}

describe('lesson player', () => {
  it('starts with four families open and focuses on the newest', async () => {
    render(<LessonPlayer />);
    await act(async () => {});
    const items = screen.getByLabelText('Letter families').querySelectorAll('li');
    expect(items).toHaveLength(LADDER.length);
    expect([...items].filter((li) => li.getAttribute('aria-label')?.endsWith('locked'))).toHaveLength(LADDER.length - 4);
    expect(screen.getByText(/በዚህ ዙር የሚለማመዱት/).textContent).toContain(String.fromCodePoint(LADDER[3]));
  });

  it('unlocks the next family after a fast, accurate round', async () => {
    render(<LessonPlayer />);
    await act(async () => {});
    await typeRound(20_000);
    expect(screen.getByText(/አዲስ ፊደላት ተከፈቱ/)).toBeInTheDocument();
    expect(getLessonState().unlocked).toBe(5);
    expect(getHistory()[0].mode).toBe('lesson');
  });

  it('says what is missing when the round was too slow', async () => {
    saveLessonState({ unlocked: 4, targetCpm: 100, rounds: 0 });
    render(<LessonPlayer />);
    await act(async () => {});
    await typeRound(10 * 60_000);
    expect(screen.getByText(/ቀጣዩን ቤተሰብ ለመክፈት/)).toBeInTheDocument();
    expect(getLessonState().unlocked).toBe(4);
  });
});
