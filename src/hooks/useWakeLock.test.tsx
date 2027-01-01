import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useWakeLock } from './useWakeLock';

describe('keeping the screen awake during play', () => {
  afterEach(() => {
    delete (navigator as unknown as { wakeLock?: unknown }).wakeLock;
  });

  it('asks for the lock while playing and lets it go after', async () => {
    const release = vi.fn(async () => {});
    const request = vi.fn(async () => ({ release, released: false }));
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
    const { rerender } = renderHook(({ on }) => useWakeLock(on), { initialProps: { on: true } });
    await Promise.resolve();
    expect(request).toHaveBeenCalledWith('screen');
    rerender({ on: false });
    await Promise.resolve();
    expect(release).toHaveBeenCalled();
  });

  it('does nothing where the browser has no wake lock', () => {
    expect(() => renderHook(() => useWakeLock(true))).not.toThrow();
  });
});
