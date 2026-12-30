'use client';

import { useStoredValue } from '@/hooks/useStoredValue';
import { DEFAULT_OPTIONS, getOptions, type Options } from '@/lib/options';

/** The person's options, kept up to date when they change anywhere in the app. */
export function useOptions(): Options {
  return useStoredValue(getOptions, DEFAULT_OPTIONS);
}
