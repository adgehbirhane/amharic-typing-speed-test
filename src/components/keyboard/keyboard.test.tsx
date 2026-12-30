import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KeyboardGuide } from './KeyboardGuide';
import { TypingTestApp } from '@/components/typing/TypingTestApp';
import { keysFor } from '@/lib/input/amharicKeyboard';
import { getHistory, saveSettings } from '@/lib/storage';
import { setOptions } from '@/lib/options';

/** Presses one key the way a browser does: beforeinput first, then the change if nobody took it. */
function press(input: HTMLInputElement, ch: string) {
  const event = new InputEvent('beforeinput', { data: ch, inputType: 'insertText', bubbles: true, cancelable: true });
  act(() => {
    input.dispatchEvent(event);
  });
  if (!event.defaultPrevented) fireEvent.change(input, { target: { value: input.value + ch } });
}

function pressAll(input: HTMLInputElement, keys: string) {
  for (const ch of keys) press(input, ch);
}

/** The keys for a whole Ethiopic text, with an apostrophe between letters so they never join. */
function keysForText(text: string): string {
  return [...text].map((ch) => (ch === ' ' ? ' ' : `${keysFor(ch)}'`)).join('');
}

function passage(): string {
  return (document.querySelector('.typing-text')?.textContent ?? '').replace(/\u00A0/g, ' ');
}

describe('built-in Amharic keyboard', () => {
  it('types the passage with Latin keys and shows the keys for the next letter', async () => {
    saveSettings({ mode: 'words', duration: 15, wordCount: 10, difficulty: 'easy', language: 'amharic' });
    render(<TypingTestApp />);
    await act(async () => {});
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    const text = passage();
    const firstWord = text.split(' ')[0];

    expect(screen.getByTestId('key-hint').textContent).toContain(text[0]);
    pressAll(input, keysForText(firstWord));
    expect(input.value).toBe(firstWord);
    expect(document.querySelectorAll('.char.incorrect')).toHaveLength(0);
    press(input, ' ');
    expect(input.value).toBe(`${firstWord} `);
  });

  it('shows a half-typed letter as being built, not as a mistake', async () => {
    saveSettings({ mode: 'words', duration: 15, wordCount: 10, difficulty: 'easy', language: 'amharic' });
    render(<TypingTestApp />);
    await act(async () => {});
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    const first = passage()[0];
    const consonant = keysFor(first)!.replace(/(ie|wa|wie|we|wi|e|u|i|a|o)$/, '');
    pressAll(input, consonant);
    expect(document.querySelectorAll('.char.incorrect')).toHaveLength(0);
  });

  it('leaves typing alone when switched off', async () => {
    setOptions({ builtInKeyboard: false });
    saveSettings({ mode: 'words', duration: 15, wordCount: 10, difficulty: 'easy', language: 'amharic' });
    render(<TypingTestApp />);
    await act(async () => {});
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    press(input, 's');
    expect(input.value).toBe('s');
    expect(getHistory()).toHaveLength(0);
  });

  it('is not used for English tests', async () => {
    saveSettings({ mode: 'words', duration: 15, wordCount: 10, difficulty: 'easy', language: 'english' });
    render(<TypingTestApp />);
    await act(async () => {});
    const input = screen.getByTestId('typing-input') as HTMLInputElement;
    press(input, 's');
    expect(input.value).toBe('s');
    expect(screen.queryByTestId('key-hint')).toBeNull();
  });
});

describe('keyboard guide page', () => {
  it('lets people try the keyboard and lists every row', async () => {
    render(<KeyboardGuide />);
    await act(async () => {});
    const box = screen.getByTestId('keyboard-try') as HTMLInputElement;
    pressAll(box, 'selam');
    expect(box.value).toBe('ሰላም');
    expect(screen.getByTestId('keyboard-table').querySelectorAll('tbody tr').length).toBe(33);
  });

  it('turns the key hints off', async () => {
    render(<KeyboardGuide />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('switch', { name: 'የቀጣዩን ፊደል ቁልፎች አሳይ' }));
    expect(JSON.parse(window.localStorage.getItem('amharic-typing-options')!).keyHints).toBe(false);
  });
});
