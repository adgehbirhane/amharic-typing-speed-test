import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CustomTextPage, detectLanguage } from './CustomTextPage';
import { customPassage } from '@/lib/customText';
import { getHistory } from '@/lib/storage';

describe('your own text', () => {
  it('cleans, repeats and shuffles the text', () => {
    expect(customPassage({ text: ' ሰላም\n\nነው ', shuffle: false, repeat: 2 })).toBe('ሰላም ነው ሰላም ነው');
    const shuffled = customPassage({ text: 'a b c d', shuffle: true, repeat: 1 }, () => 0);
    expect(shuffled.split(' ').sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(customPassage({ text: '   ', shuffle: false, repeat: 1 })).toBe('');
  });

  it('counts Amharic speed for Amharic text and English speed for English text', () => {
    expect(detectLanguage('ሰላም ነው hello')).toBe('amharic');
    expect(detectLanguage('hello there ሰላም')).toBe('english');
  });

  it('types a pasted text and saves the result', async () => {
    render(<CustomTextPage />);
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'መተየብ ጀምር' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('ጽሑፍ'), { target: { value: 'ሰላም ነው' } });
    fireEvent.click(screen.getByRole('button', { name: 'መተየብ ጀምር' }));
    await act(async () => {});
    const box = screen.getByTestId('typing-input');
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
    fireEvent.change(box, { target: { value: 'ሰ' } });
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000 + 6_000);
    fireEvent.change(box, { target: { value: 'ሰላም ነው' } });
    await act(async () => {});
    expect(getHistory().at(-1)).toMatchObject({ mode: 'custom', language: 'amharic' });
    fireEvent.click(screen.getAllByRole('button', { name: 'ጽሑፉን ቀይር' })[0]);
    expect((screen.getByLabelText('ጽሑፍ') as HTMLTextAreaElement).value).toBe('ሰላም ነው');
  });
});
