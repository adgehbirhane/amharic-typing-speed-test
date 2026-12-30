import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TypingTestApp } from './TypingTestApp';
import { getHistory, saveSettings } from '@/lib/storage';
import type { TestSettings } from '@/lib/typing/types';

function passage(): string {
  const el = document.querySelector('.typing-text');
  return (el?.textContent ?? '').replace(/\u00A0/g, ' ');
}

function typingInput(): HTMLInputElement {
  return screen.getByTestId('typing-input') as HTMLInputElement;
}

async function setup(settings: Partial<TestSettings> = {}) {
  saveSettings({ mode: 'words', duration: 15, wordCount: 10, difficulty: 'easy', language: 'amharic', ...settings });
  render(<TypingTestApp />);
  await act(async () => {});
  return { text: passage(), input: typingInput() };
}

function type(input: HTMLInputElement, value: string) {
  fireEvent.change(input, { target: { value } });
}

/** Types the rest of the text as if `ms` had passed since the test started. */
function typeRestAfter(input: HTMLInputElement, value: string, ms: number) {
  const now = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(now + ms);
  type(input, value);
}

describe('TypingTestApp', () => {
  it('loads the saved settings and shows a passage', async () => {
    const { text } = await setup();
    expect(text.split(' ')).toHaveLength(10);
    expect(screen.getByRole('radio', { name: 'ቃላት' })).toHaveAttribute('aria-checked', 'true');
  });

  it('keeps the very first keystroke (it used to be dropped)', async () => {
    const { text, input } = await setup();
    type(input, text[0]);
    expect(input.value).toBe(text[0]);
    expect(document.querySelector('.char')?.className).toContain('correct');
  });

  it('finishes a words test, shows results and saves them', async () => {
    const { text, input } = await setup();
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
    type(input, text[0]);
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000 + 30_000);
    type(input, text);
    expect(await screen.findByTestId('test-results')).toBeInTheDocument();
    const history = getHistory();
    expect(history).toHaveLength(1);
    // 10 correct words in 30 seconds = 20 WPM.
    expect(history[0].wpm).toBe(20);
    expect(history[0].accuracy).toBe(100);
    expect(history[0].mode).toBe('words');
    expect(history[0].length).toBe(10);
  });

  it('does not save text that arrives faster than a person can type', async () => {
    const { text, input } = await setup();
    type(input, text); // the whole passage in one go, as autocomplete or a script would
    expect(await screen.findByTestId('test-results')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('አልተቀመጠም');
    expect(getHistory()).toHaveLength(0);
  });

  it('counts a corrected mistake against accuracy', async () => {
    const { text, input } = await setup();
    const wrong = text[0] === 'ሀ' ? 'በ' : 'ሀ';
    type(input, text[0]);
    type(input, text[0] + wrong); // wrong second character
    type(input, text[0] + wrong + text[2]); // moved past it: committed mistake
    type(input, text.slice(0, 2)); // went back and fixed it
    typeRestAfter(input, text, 30_000);
    await screen.findByTestId('test-results');
    const [entry] = getHistory();
    expect(entry.accuracy).toBeLessThan(100);
  });

  it('does not count a half-built Amharic syllable from an input method as a mistake', async () => {
    const { text, input } = await setup({ wordCount: 10 });
    // Pretend the input method first produces the sixth form of the consonant.
    const first = text[0];
    const row = Math.floor((first.codePointAt(0)! - 0x1200) / 8);
    const sixth = String.fromCodePoint(0x1200 + row * 8 + 5);
    fireEvent.compositionStart(input);
    type(input, sixth);
    expect(document.querySelector('.char')?.className).toMatch(/pending|correct/);
    type(input, first);
    fireEvent.compositionEnd(input, { target: { value: first } });
    typeRestAfter(input, text, 30_000);
    await screen.findByTestId('test-results');
    expect(getHistory()[0].accuracy).toBe(100);
  });

  it('ends a time test when the timer runs out and never runs out of text', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    const { text, input } = await setup({ mode: 'time', duration: 15 });
    type(input, text.slice(0, 5));
    // Type past the end of the first passage: more text must be added.
    const longer = passage();
    type(input, longer.slice(0, longer.length - 10));
    expect(passage().length).toBeGreaterThan(longer.length);
    expect(screen.getByTestId('test-counter').textContent).toBe('15');
    await act(async () => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.getByTestId('test-counter').textContent).toBe('10');
    await act(async () => {
      vi.advanceTimersByTime(10_500);
    });
    expect(await screen.findByTestId('test-results')).toBeInTheDocument();
    expect(getHistory()[0].elapsedMs).toBe(15_000);
  });

  it('restarts with Tab and Escape', async () => {
    const { text, input } = await setup();
    type(input, text.slice(0, 3));
    fireEvent.keyDown(input, { key: 'Tab' });
    expect(typingInput().value).toBe('');
    type(typingInput(), passage().slice(0, 2));
    fireEvent.keyDown(typingInput(), { key: 'Escape' });
    expect(typingInput().value).toBe('');
  });

  it('blocks pasting', async () => {
    const { input } = await setup();
    const event = new Event('paste', { bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('repeats the same text or a new text from the results screen', async () => {
    const { text, input } = await setup();
    type(input, text);
    await screen.findByTestId('test-results');
    fireEvent.click(screen.getByRole('button', { name: 'ይህንኑ እንደገና' }));
    await waitFor(() => expect(passage()).toBe(text));
  });

  it('saves changed settings', async () => {
    await setup();
    fireEvent.click(screen.getByRole('radio', { name: 'ጊዜ' }));
    fireEvent.click(screen.getByRole('radio', { name: '60' }));
    await act(async () => {});
    expect(JSON.parse(window.localStorage.getItem('amharic-typing-settings')!)).toMatchObject({ mode: 'time', duration: 60 });
  });

  it('ignores invalid saved settings', async () => {
    window.localStorage.setItem('amharic-typing-settings', JSON.stringify({ mode: 'nope', duration: 7 }));
    render(<TypingTestApp />);
    await act(async () => {});
    expect(screen.getByRole('radio', { name: 'ጊዜ' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: '30' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('practice topics', () => {
  it('types proverbs when that topic is picked, and hides the topic row for word tests', async () => {
    await setup({ mode: 'quote' });
    const picker = screen.getByTestId('topic-picker');
    fireEvent.click(within(picker).getByRole('radio', { name: 'ተረትና ምሳሌ' }));
    await act(async () => {});
    const { TOPIC_PASSAGES } = await import('@/lib/topics/texts');
    expect(TOPIC_PASSAGES.proverbs).toContain(passage());
    expect(screen.queryByRole('radiogroup', { name: 'Difficulty' })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'ቃላት' }));
    await act(async () => {});
    expect(screen.queryByTestId('topic-picker')).toBeNull();
    expect(screen.getByRole('radiogroup', { name: 'Difficulty' })).toBeInTheDocument();
  });
});

describe('mistake review', () => {
  it('lists the words typed wrong and practises just those words', async () => {
    const { text, input } = await setup({ mode: 'words', wordCount: 10 });
    const words = text.split(' ');
    // Type the first letter of the second word wrong, fix it, then finish at a human speed.
    const firstWord = `${words[0]} `;
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
    type(input, firstWord);
    type(input, `${firstWord}xy`);
    type(input, firstWord);
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000 + 30_000);
    type(input, text);
    const review = await screen.findByTestId('mistake-review');
    expect(review.textContent).toContain('1 ቃላት ስህተት ነበረባቸው');
    fireEvent.click(within(review).getByRole('button', { name: /እነዚህን ቃላት ተለማመድ/ }));
    const drill = await screen.findByTestId('missed-words-drill');
    const practised = within(drill).getByText((_, el) => el?.classList.contains('typing-text') ?? false);
    const drillWords = (practised.textContent ?? '').replace(/\u00A0/g, ' ').trim().split(' ');
    expect(new Set(drillWords)).toEqual(new Set([words[1].replace(/[።፣]/g, '')]));
    fireEvent.click(within(drill).getByRole('button', { name: 'ወደ ውጤቱ ተመለስ' }));
    expect(screen.getByTestId('test-results')).toBeInTheDocument();
  });
});
