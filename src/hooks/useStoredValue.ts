'use client';

import { useEffect, useState } from 'react';
import { STORAGE_EVENT } from '@/lib/storage';

/**
 * Reads a value from local storage after mount (so the server render and the
 * first client render match) and re-reads it whenever the app saves something
 * or another tab changes storage.
 */
export function useStoredValue<T>(readValue: () => T, fallback: T): T {
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    const refresh = () => setValue(readValue());
    refresh();
    window.addEventListener(STORAGE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(STORAGE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
    // readValue is expected to be a stable module-level function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return value;
}
