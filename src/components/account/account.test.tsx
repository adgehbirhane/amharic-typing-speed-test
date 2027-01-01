import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({
  available: true,
  account: null as null | { id?: string; email: string; name?: string; avatar?: string; provider?: 'google' | 'email'; createdAt?: string },
  auto: true,
  choice: false,
  summary: null as null | { at: number; added: number; firstTime: boolean },
  google: false,
  googleOk: true,
  send: vi.fn(async () => 'sent' as const),
  sync: vi.fn(async (): Promise<{ kind: string; added?: number; firstTime?: boolean; tests?: number }> => ({ kind: 'synced', added: 0, firstTime: false })),
  signOut: vi.fn(async () => {}),
  remove: vi.fn(async () => 'deleted' as const),
  everywhere: vi.fn(async () => true),
}));

vi.mock('@/lib/sync/account', () => ({
  get GOOGLE_SIGN_IN() {
    return auth.google;
  },
  signInError: (search: string, hash: string) => {
    for (const part of [search.replace(/^\?/, ''), hash.replace(/^#/, '')]) {
      const m = new URLSearchParams(part).get('error_description');
      if (m) return m;
    }
    return null;
  },
  accountsAvailable: () => auth.available,
  watchAccount: async (cb: (a: unknown) => void) => {
    cb(auth.account);
    return () => {};
  },
  sendSignInLink: auth.send,
  signInWithGoogle: vi.fn(async () => auth.googleOk),
  signOut: auth.signOut,
  deleteAccount: auth.remove,
  signOutEverywhere: auth.everywhere,
  syncNow: auth.sync,
  lastSyncedAt: () => null,
  autoSyncOn: () => auth.auto,
  setAutoSync: (on: boolean) => {
    auth.auto = on;
  },
  lastSyncSummary: () => auth.summary,
  needsChoice: () => auth.choice,
}));

import { AccountPage } from './AccountPage';

describe('account page', () => {
  it('explains that accounts are not open yet without a server', async () => {
    auth.available = false;
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByTestId('accounts-unavailable')).toBeInTheDocument();
    auth.available = true;
  });

  it('emails a sign-in link and says where to look', async () => {
    auth.account = null;
    render(<AccountPage />);
    await act(async () => {});
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'me@example.com' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'የመግቢያ ሊንክ ላክ' }));
    });
    expect(auth.send).toHaveBeenCalledWith('me@example.com');
    expect(screen.getByTestId('link-sent').textContent).toContain('me@example.com');
  });

  it('shows the signed-in account and syncs on request', async () => {
    auth.account = { email: 'me@example.com' };
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByText('me@example.com')).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'አሁን አመሳስል' }));
    });
    expect(auth.sync).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'ውጣ' }));
    expect(auth.signOut).toHaveBeenCalled();
  });

  it('puts Google first when it is set up, with the email link tucked behind a button', async () => {
    auth.account = null;
    auth.google = true;
    auth.googleOk = false;
    render(<AccountPage />);
    await act(async () => {});
    const google = screen.getByTestId('google-sign-in');
    expect(google).toHaveTextContent('በGoogle ይቀጥሉ');
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.click(google);
    });
    expect(screen.getByText(/ወደ Google መሄድ አልተቻለም/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'በኢሜይል ሊንክ ይግቡ' }));
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    auth.google = false;
    auth.googleOk = true;
  });

  it('says why when Google sign-in comes back with an error, and clears it from the address', async () => {
    auth.account = null;
    auth.google = true;
    window.history.replaceState(null, '', '/account?error=access_denied&error_description=The+user+cancelled');
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByRole('alert')).toHaveTextContent('The user cancelled');
    expect(window.location.search).toBe('');
    auth.google = false;
  });

  it('shows the Google name, email and photo once signed in', async () => {
    auth.account = { email: 'me@example.com', name: 'Abebe Kebede', avatar: 'https://lh3.googleusercontent.com/a/photo' };
    const { container } = render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByText('Abebe Kebede')).toBeInTheDocument();
    expect(screen.getByText('me@example.com')).toBeInTheDocument();
    expect(container.querySelector('img')?.getAttribute('src')).toBe('https://lh3.googleusercontent.com/a/photo');
    auth.account = null;
  });

  it('links the terms and privacy policy from sign-in', async () => {
    auth.account = null;
    render(<AccountPage />);
    await act(async () => {});
    const note = screen.getByTestId('sign-in-agreement');
    expect(note.querySelector('a[href="/terms"]')).not.toBeNull();
    expect(note.querySelector('a[href="/privacy"]')).not.toBeNull();
  });

  it('deletes the account only after a second, clear confirmation', async () => {
    auth.account = { email: 'me@example.com' };
    render(<AccountPage />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: 'አካውንቱን አጥፋ' }));
    expect(auth.remove).not.toHaveBeenCalled();
    const confirm = screen.getByRole('button', { name: 'አዎ፣ አካውንቴን አጥፋ' });
    expect(document.activeElement).toBe(confirm);
    fireEvent.click(screen.getByRole('button', { name: 'ተው' }));
    expect(screen.queryByTestId('delete-account')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'አካውንቱን አጥፋ' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'አዎ፣ አካውንቴን አጥፋ' }));
    });
    expect(auth.remove).toHaveBeenCalledTimes(1);
    auth.account = null;
  });

  it('syncs by itself by default, says what came from this device, and can be turned off', async () => {
    auth.account = { id: 'u1', email: 'me@example.com' };
    auth.summary = { at: Date.now(), added: 3, firstTime: true };
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByTestId('sync-added')).toHaveTextContent('3');
    const toggle = screen.getByRole('switch', { name: 'በራሱ አመሳስል' });
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(toggle);
    expect(auth.auto).toBe(false);
    auth.auto = true;
    auth.summary = null;
    auth.account = null;
  });

  it('asks what to do with another account’s progress before syncing it', async () => {
    auth.account = { id: 'u2', email: 'b@example.com' };
    auth.choice = true;
    auth.sync.mockClear();
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByTestId('sync-choice')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'አሁን አመሳስል' })).toBeDisabled();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'ወደዚህ አካውንት ጨምር' }));
    });
    expect(auth.sync).toHaveBeenCalledWith('merge');
    expect(screen.queryByTestId('sync-choice')).not.toBeInTheDocument();
    auth.choice = false;
    auth.account = null;
  });

  it('shows how the person signed in, when they joined, their stats and their leaderboard name', async () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      'amharic-typing-history',
      JSON.stringify([
        { id: 'a', timestamp: 1, wpm: 40, accuracy: 96, mode: 'time', difficulty: 'medium' },
        { id: 'b', timestamp: 2, wpm: 50, accuracy: 98, mode: 'time', difficulty: 'medium' },
      ]),
    );
    window.localStorage.setItem('amharic-typing-profile', JSON.stringify({ id: 'x', name: 'Abebe' }));
    auth.account = { id: 'u1', email: 'me@example.com', name: 'Abebe Kebede', provider: 'google', createdAt: '2026-12-01T00:00:00Z' };
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByTestId('account-meta')).toHaveTextContent('በGoogle ገብተዋል');
    const stats = screen.getByTestId('account-stats');
    expect(stats).toHaveTextContent('50 WPM');
    expect(stats).toHaveTextContent('45 WPM');
    expect(screen.getByTestId('account-board')).toHaveTextContent('«Abebe»');
    expect(screen.getByRole('link', { name: 'ቀይር' })).toHaveAttribute('href', '/settings#leaderboards');
    auth.account = null;
  });

  it('signs out on all devices only after confirming', async () => {
    auth.account = { id: 'u1', email: 'me@example.com' };
    render(<AccountPage />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: 'ከሁሉም መሣሪያዎች ውጣ' }));
    expect(auth.everywhere).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'አዎ፣ ከሁሉም ውጣ' }));
    });
    expect(auth.everywhere).toHaveBeenCalledTimes(1);
    auth.account = null;
  });

  it('lets guests download their data and see their stats too', async () => {
    auth.account = null;
    render(<AccountPage />);
    await act(async () => {});
    expect(screen.getByTestId('download-data')).toBeInTheDocument();
    expect(screen.getByTestId('account-stats')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ከሁሉም መሣሪያዎች ውጣ' })).not.toBeInTheDocument();
  });
});
