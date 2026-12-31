import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useTypingSession, type FinishDetails } from './useTypingSession';

describe('letter timing', () => {
  it('times each letter from the one before it, counting the time spent fixing a mistake', () => {
    let details: FinishDetails | null = null;
    const now = vi.spyOn(Date, 'now');
    const { result } = renderHook(() =>
      useTypingSession({
        createText: () => 'ሰላም',
        language: 'amharic',
        configKey: 'x',
        requireCorrect: true,
        onFinish: (_r, d) => {
          details = d;
        },
      }),
    );
    const typeAt = (ms: number, value: string) => {
      now.mockReturnValue(ms);
      act(() => result.current.handleInput(value));
    };
    typeAt(1000, 'ስ');
    typeAt(1100, 'ሰ');
    typeAt(1500, 'ሰል');
    typeAt(1700, 'ሰላ');
    typeAt(2000, 'ሰላበ');
    typeAt(2300, 'ሰላ');
    typeAt(2600, 'ሰላም');
    expect(details).not.toBeNull();
    const times = details!.charTimes!;
    expect(times.has(0)).toBe(false);
    expect(times.get(1)).toBe(600);
    expect(times.get(2)).toBe(900);
  });
});

describe('strict typing options', () => {
  const session = () =>
    renderHook(() => useTypingSession({ createText: () => 'abc def', language: 'english', configKey: 'strict' })).result;

  it('holds the typist at a wrong letter and still counts the mistake', async () => {
    const { setOptions } = await import('@/lib/options');
    act(() => {
      setOptions({ stopOnError: 'letter' });
    });
    const result = session();
    act(() => result.current.handleInput('a'));
    act(() => result.current.handleInput('ax'));
    let held = true;
    act(() => {
      held = result.current.handleInput('axc');
    });
    expect(held).toBe(false);
    expect(result.current.input).toBe('ax');
    act(() => result.current.handleInput('a'));
    act(() => result.current.handleInput('ab'));
    expect(result.current.input).toBe('ab');
    act(() => {
      setOptions({ stopOnError: 'off' });
    });
  });

  it('ignores backspace when it is turned off', async () => {
    const { setOptions } = await import('@/lib/options');
    act(() => {
      setOptions({ noBackspace: true });
    });
    const result = session();
    act(() => result.current.handleInput('ab'));
    act(() => result.current.handleInput('abx'));
    act(() => result.current.handleInput('ab'));
    expect(result.current.input).toBe('abx');
    act(() => {
      setOptions({ noBackspace: false });
    });
  });
});
