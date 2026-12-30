'use client';

import { useEffect } from 'react';
import { useOptions } from '@/hooks/useOptions';
import { lookAttributes } from '@/lib/options';

/** Keeps the caret, text size and font attributes on <html> in step with the settings. */
export function LookSettings() {
  const options = useOptions();
  useEffect(() => {
    for (const [name, value] of Object.entries(lookAttributes(options))) {
      document.documentElement.setAttribute(name, value);
    }
  }, [options]);
  return null;
}
