import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TestConfig } from './TestConfig';
import type { TestSettings } from '@/lib/typing/types';

const base: TestSettings = { mode: 'words', duration: 30, wordCount: 25, difficulty: 'medium', language: 'amharic' };

describe('test options', () => {
  it('shows punctuation and numbers only for word tests', () => {
    const onChange = vi.fn();
    const { rerender } = render(<TestConfig settings={base} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /ሥርዓተ ነጥብ/ }));
    expect(onChange).toHaveBeenCalledWith({ ...base, punctuation: true });
    rerender(<TestConfig settings={{ ...base, mode: 'time' }} onChange={onChange} />);
    expect(screen.queryByRole('button', { name: /ሥርዓተ ነጥብ/ })).toBeNull();
    rerender(<TestConfig settings={{ ...base, mode: 'zen' }} onChange={onChange} />);
    expect(screen.queryByRole('radiogroup', { name: 'Difficulty' })).toBeNull();
  });

  it('opens every option in a sheet on phones, and closes with Escape', () => {
    const onChange = vi.fn();
    render(<TestConfig settings={base} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Test settings' }));
    const sheet = screen.getByRole('dialog', { name: 'Test settings' });
    fireEvent.click(within(sheet).getByRole('radio', { name: '50' }));
    expect(onChange).toHaveBeenCalledWith({ ...base, wordCount: 50 });
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
