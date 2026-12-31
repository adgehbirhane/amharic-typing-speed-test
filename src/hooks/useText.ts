'use client';

import { useOptions } from '@/hooks/useOptions';
import type { Locale } from '@/lib/i18n/messages';

/**
 * Text kept beside the component that shows it, in both interface languages. The English
 * set must have every Amharic entry with the same shape (a type error otherwise), and an
 * entry can be a function for text with values in it.
 */
export function defineText<T extends Record<string, string | ((...args: never[]) => string)>>(am: T, en: { [K in keyof T]: T[K] }): Record<Locale, T> {
  return { am, en };
}

/** The text set for the person's interface language. */
export function useText<T>(texts: Record<Locale, T>): T {
  return texts[useOptions().locale];
}
