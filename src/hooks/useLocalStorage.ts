// hooks/useLocalStorage.ts
'use client';

import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Initialize from localStorage after component mounts
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
    }
  }, [key]);

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      // Only update localStorage if we're in the browser
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue] as const;
}

export function useUserPreferences() {
  // Define default preferences inside the hook to make it stable
  const getDefaultPreferences = () => ({
    duration: 60,
    difficulty: 'medium' as const,
    theme: 'light' as const
  });

  const [preferences, setPreferences] = useState(getDefaultPreferences);

  // Load preferences after component mounts
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = window.localStorage.getItem('userPreferences');
        if (saved) {
          const parsed = JSON.parse(saved);
          setPreferences({ ...getDefaultPreferences(), ...parsed });
        }
      }
    } catch (error) {
      console.warn('Failed to load user preferences:', error);
    }
  }, []); // Empty dependency array since getDefaultPreferences is stable

  const updatePreferences = (newPreferences: Partial<typeof preferences>) => {
    setPreferences(prev => {
      const updated = { ...prev, ...newPreferences };
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('userPreferences', JSON.stringify(updated));
        }
      } catch (error) {
        console.warn('Failed to save user preferences:', error);
      }
      return updated;
    });
  };

  return [preferences, updatePreferences] as const;
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Initialize theme after component mounts
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') {
          setTheme(saved);
        } else {
          // Check system preference
          const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          setTheme(systemTheme);
        }
      }
    } catch (error) {
      console.warn('Failed to load theme:', error);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
      localStorage.setItem('theme', theme);
      
      // Also update the html element class
      document.documentElement.className = theme;
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return [theme, toggleTheme] as const;
}