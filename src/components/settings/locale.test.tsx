import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';


import { SettingsPage } from './SettingsPage';
import { Footer } from '@/components/Footer';
import { LookSettings } from '@/components/app/LookSettings';
import { ThemeProvider } from '@/components/ThemeProvider';
import { getOptions } from '@/lib/options';

describe('interface language', () => {
  beforeEach(() => window.localStorage.clear());

  it('switches the interface to English and back, and keeps the choice', () => {
    render(
      <ThemeProvider>
        <LookSettings />
        <SettingsPage />
        <Footer />
      </ThemeProvider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'ቅንብሮች' })).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'English' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeTruthy();
    expect(screen.getByText('Key sound')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Keyboard guide' })).toBeTruthy();
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(getOptions().locale).toBe('en');

    // Resetting the other settings leaves the language alone.
    fireEvent.click(screen.getByRole('button', { name: 'Reset to defaults' }));
    expect(getOptions().locale).toBe('en');

    fireEvent.click(screen.getByRole('radio', { name: 'አማርኛ' }));
    expect(screen.getByRole('heading', { level: 1, name: 'ቅንብሮች' })).toBeTruthy();
    expect(document.documentElement.getAttribute('lang')).toBe('am');
  });
});
