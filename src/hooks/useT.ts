'use client';

import { useCallback } from 'react';
import { useOptions } from '@/hooks/useOptions';
import { translate, type Locale, type MessageKey } from '@/lib/i18n/messages';

/** The interface text in the person's chosen language. */
export function useT(): { t: (key: MessageKey, vars?: Record<string, string | number>) => string; locale: Locale } {
  const { locale } = useOptions();
  const t = useCallback((key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars), [locale]);
  return { t, locale };
}
