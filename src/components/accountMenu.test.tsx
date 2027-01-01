import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/components/ThemeProvider';
import { getOptions, setOptions } from '@/lib/options';

const auth = vi.hoisted(() => ({
  available: true,
  account: null as null | { email: string; name?: string; avatar?: string },
  signOut: vi.fn(async () => {}),
}));

vi.mock('@/lib/sync/account', () => ({
  accountsAvailable: () => auth.available,
  watchAccount: async (cb: (a: unknown) => void) => {
    cb(auth.account);
    return () => {};
  },
  signOut: auth.signOut,
}));

import { AccountMenu } from './AccountMenu';

async function renderMenu() {
  const view = render(
    <ThemeProvider>
      <AccountMenu />
    </ThemeProvider>,
  );
  await act(async () => {});
  return view;
}

describe('account menu', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setOptions({ locale: 'en' });
    auth.available = true;
    auth.account = null;
  });

  it('opens from one button, offers sign-in to guests, and closes with Escape back on the button', async () => {
    await renderMenu();
    const button = screen.getByTestId('account-menu-button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const signIn = screen.getByRole('link', { name: 'Sign in' });
    expect(signIn).toHaveAttribute('href', '/account');
    expect(document.activeElement).toBe(signIn);
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(screen.queryByTestId('account-menu')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(button);
  });

  it('switches the language and the theme, with arrow keys too', async () => {
    await renderMenu();
    fireEvent.click(screen.getByTestId('account-menu-button'));
    const english = screen.getByRole('radio', { name: 'English' });
    expect(english).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(english, { key: 'ArrowRight' });
    expect(getOptions().locale).toBe('am');
    fireEvent.click(screen.getByRole('radio', { name: /ብሩህ/ }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('netela');
    fireEvent.click(screen.getByRole('radio', { name: /ጨለማ/ }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('tilet');
    fireEvent.click(screen.getByRole('radio', { name: /እንደ መሣሪያው/ }));
    expect(window.localStorage.getItem('amharic-typing-theme')).toBe('system');
  });

  it('shows the Google photo and name once signed in, and signs out', async () => {
    auth.account = { email: 'me@example.com', name: 'Abebe Kebede', avatar: 'https://lh3.googleusercontent.com/a/p' };
    const { container } = await renderMenu();
    const button = screen.getByTestId('account-menu-button');
    expect(button.getAttribute('aria-label')).toContain('Abebe Kebede');
    expect(container.querySelector('button img')?.getAttribute('src')).toBe('https://lh3.googleusercontent.com/a/p');
    fireEvent.click(button);
    expect(screen.getByText('me@example.com')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(auth.signOut).toHaveBeenCalled();
  });

  it('keeps language and theme without accounts, and closes on a click outside', async () => {
    auth.available = false;
    await renderMenu();
    fireEvent.click(screen.getByTestId('account-menu-button'));
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
    expect(screen.getByTestId('language-switch')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /All settings/ })).toHaveAttribute('href', '/settings');
    fireEvent.pointerDown(document.body);
    expect(screen.queryByTestId('account-menu')).not.toBeInTheDocument();
  });

  it('keeps Tab inside the menu away from page shortcuts', async () => {
    await renderMenu();
    const page = vi.fn();
    window.addEventListener('keydown', page);
    fireEvent.click(screen.getByTestId('account-menu-button'));
    fireEvent.keyDown(screen.getByRole('radio', { name: 'English' }), { key: 'Tab' });
    expect(page).not.toHaveBeenCalled();
    window.removeEventListener('keydown', page);
  });
});
