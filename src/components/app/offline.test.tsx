import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OfflineStatus } from './OfflineStatus';
import { ServiceWorker, workerUrl } from './ServiceWorker';

function goOffline(offline: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(!offline);
  window.dispatchEvent(new Event(offline ? 'offline' : 'online'));
}

describe('offline notice', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows nothing online, a notice offline, and "back online" when the connection returns', async () => {
    render(<OfflineStatus />);
    await act(async () => {});
    expect(screen.queryByTestId('offline-status')).toBeNull();
    await act(async () => goOffline(true));
    expect(screen.getByTestId('offline-status').textContent).toContain('ከኢንተርኔት ውጪ ነዎት');
    await act(async () => goOffline(false));
    expect(screen.getByTestId('offline-status').textContent).toContain('ተመልሰው ተገናኝተዋል');
  });
});

describe('service worker registration', () => {
  it('puts the build version in the worker address so each release updates', () => {
    expect(workerUrl('a1b2')).toBe('/sw.js?v=a1b2');
  });

  it('stays out of the way in tests and development', () => {
    const { container } = render(<ServiceWorker />);
    expect(container.innerHTML).toBe('');
  });
});
