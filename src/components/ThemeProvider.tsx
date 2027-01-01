'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { THEME_IDS, themeById, type ThemeChoice, type ThemeId, type ThemeScheme, DEFAULT_DARK, DEFAULT_LIGHT } from '@/lib/themes';

/** Kept for older callers: the light or dark side of the current theme. */
export type Theme = ThemeScheme;

export const THEME_STORAGE_KEY = 'amharic-typing-theme';

interface ThemeContextType {
  /** What the person picked: a theme, or "system" to follow the device. */
  choice: ThemeChoice;
  /** The theme on screen now. */
  themeId: ThemeId;
  /** Whether the theme on screen is light or dark. */
  theme: ThemeScheme;
  setTheme: (choice: ThemeChoice) => void;
  /** Switches between the default dark and light themes. */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Runs before the page paints (see layout.tsx) so the saved or system theme is
 * applied immediately, without a flash of the wrong colours.
 */
export const themeInitScript = `(function(){try{var ids=${JSON.stringify(THEME_IDS)};var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(ids.indexOf(t)<0){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'${DEFAULT_DARK}':'${DEFAULT_LIGHT}';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','${DEFAULT_DARK}');}})();`;

function systemTheme(): ThemeId {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? DEFAULT_DARK : DEFAULT_LIGHT;
}

function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && (saved === 'system' || THEME_IDS.includes(saved))) return saved as ThemeChoice;
  } catch {
    // storage blocked
  }
  return 'system';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useState<ThemeChoice>('system');
  const [themeId, setThemeId] = useState<ThemeId>(DEFAULT_DARK);

  const apply = useCallback((next: ThemeChoice) => {
    const id = next === 'system' ? systemTheme() : next;
    document.documentElement.setAttribute('data-theme', id);
    setThemeId(id);
  }, []);

  // Pick up the saved choice, and follow the device while "system" is chosen.
  useEffect(() => {
    const saved = readChoice();
    setChoice(saved);
    apply(saved);
  }, [apply]);

  useEffect(() => {
    if (choice !== 'system' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => apply('system');
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, [choice, apply]);

  const setTheme = useCallback(
    (next: ThemeChoice) => {
      setChoice(next);
      apply(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore: storage blocked
      }
    },
    [apply],
  );

  const scheme = themeById(themeId).scheme;
  const toggleTheme = useCallback(() => setTheme(scheme === 'light' ? DEFAULT_DARK : DEFAULT_LIGHT), [scheme, setTheme]);

  return (
    <ThemeContext.Provider value={{ choice, themeId, theme: scheme, setTheme, toggleTheme }}>
      {/* Every animation on the site follows the device's reduce-motion setting. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeContext.Provider>
  );
}
