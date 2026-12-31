import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({
  available: true,
  account: null as null | { email: string },
  send: vi.fn(async () => 'sent' as const),
  sync: vi.fn(async () => true),
  signOut: vi.fn(async () => {}),
}));

vi.mock('@/lib/sync/account', () => ({
  GOOGLE_SIGN_IN: false,
  accountsAvailable: () => auth.available,
  watchAccount: async (cb: (a: unknown) => void) => {
    cb(auth.account);
    return () => {};
  },
  sendSignInLink: auth.send,
  signInWithGoogle: vi.fn(),
  signOut: auth.signOut,
  syncNow: auth.sync,
  lastSyncedAt: () => null,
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
});
