import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SettingsPage } from './SettingsPage';
import { LookSettings } from '@/components/app/LookSettings';
import { ThemeProvider } from '@/components/ThemeProvider';
import { TypingArea } from '@/components/typing/TypingArea';
import { DEFAULT_OPTIONS, getOptions, lookInitScript, setOptions } from '@/lib/options';
import { STORAGE_KEYS } from '@/lib/storage';

const sound = vi.hoisted(() => ({ playKey: vi.fn(), playError: vi.fn() }));
vi.mock('@/lib/sound', () => sound);

function renderSettings() {
  return render(
    <ThemeProvider>
      <LookSettings />
      <SettingsPage />
    </ThemeProvider>,
  );
}

describe('settings', () => {
  beforeEach(() => {
    sound.playKey.mockClear();
    sound.playError.mockClear();
  });

  it('ignores stored values that are not real choices', () => {
    window.localStorage.setItem(STORAGE_KEYS.options, JSON.stringify({ keySound: 'loud', volume: 400, caretStyle: 'block', textSize: 3 }));
    expect(getOptions()).toEqual({ ...DEFAULT_OPTIONS, volume: 100, caretStyle: 'block' });
  });

  it('applies caret, size and font before the page paints', () => {
    window.localStorage.setItem(STORAGE_KEYS.options, JSON.stringify({ caretStyle: 'underline', textSize: 'xlarge', typingFont: 'weird', smoothCaret: false }));
    new Function(lookInitScript)();
    const html = document.documentElement;
    expect(html.getAttribute('data-caret')).toBe('underline');
    expect(html.getAttribute('data-text-size')).toBe('xlarge');
    expect(html.getAttribute('data-typing-font')).toBe('abyssinica');
    expect(html.getAttribute('data-smooth-caret')).toBe('off');
  });

  it('changes the look at once and keeps it', async () => {
    renderSettings();
    await act(async () => {});
    fireEvent.click(screen.getByRole('radio', { name: 'ሳጥን' }));
    fireEvent.click(screen.getByRole('radio', { name: 'ትልቅ' }));
    fireEvent.click(screen.getByRole('radio', { name: 'መንበረ' }));
    fireEvent.click(screen.getByRole('radio', { name: 'JetBrains Mono' }));
    await act(async () => {});
    const html = document.documentElement;
    expect(html.getAttribute('data-caret')).toBe('block');
    expect(html.getAttribute('data-text-size')).toBe('large');
    expect(html.getAttribute('data-typing-font')).toBe('menbere');
    expect(getOptions()).toMatchObject({ caretStyle: 'block', textSize: 'large', typingFont: 'menbere', latinFont: 'jetbrains' });
    expect(html.getAttribute('data-latin-font')).toBe('jetbrains');
    expect(screen.getByRole('radio', { name: 'ሳጥን' })).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('radio', { name: 'ነጠላ (Netela)' }));
    expect(html.getAttribute('data-theme')).toBe('netela');
    fireEvent.click(screen.getByRole('radio', { name: 'ቡና (Coffee)' }));
    expect(html.getAttribute('data-theme')).toBe('coffee');
    expect(window.localStorage.getItem('amharic-typing-theme')).toBe('coffee');
    expect(screen.getByRole('radio', { name: 'ቡና (Coffee)' })).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'ወደ መጀመሪያው መልስ' }));
    await act(async () => {});
    expect(html.getAttribute('data-caret')).toBe('line');
  });

  it('previews a key sound when one is picked, and sets the volume', async () => {
    renderSettings();
    await act(async () => {});
    fireEvent.click(screen.getByRole('radio', { name: 'የታይፕራይተር' }));
    expect(sound.playKey).toHaveBeenCalledWith('typewriter', 50);
    fireEvent.change(screen.getByLabelText('Volume'), { target: { value: '80' } });
    expect(getOptions().volume).toBe(80);
  });

  it('plays the key sound for right letters and the error sound for wrong ones', async () => {
    setOptions({ keySound: 'click', volume: 60, builtInKeyboard: false });
    const { rerender } = render(<TypingArea text="ሰላም" input="" language="amharic" onInput={() => {}} />);
    await act(async () => {});
    rerender(<TypingArea text="ሰላም" input="ሰ" language="amharic" onInput={() => {}} />);
    expect(sound.playKey).toHaveBeenCalledWith('click', 60);
    rerender(<TypingArea text="ሰላም" input="ሰበ" language="amharic" onInput={() => {}} />);
    expect(sound.playError).toHaveBeenCalledWith(60);
    sound.playKey.mockClear();
    rerender(<TypingArea text="ሰላም" input="ሰ" language="amharic" onInput={() => {}} />);
    expect(sound.playKey).not.toHaveBeenCalled();
  });
});
