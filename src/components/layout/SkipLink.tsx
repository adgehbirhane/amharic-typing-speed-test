'use client';

import React from 'react';
import { useT } from '@/hooks/useT';

/** A link to the main content for keyboard users, shown only when focused. */
export function SkipLink() {
  const { t } = useT();
  return (
    <a href="#main" className="sr-only z-50 rounded-lg bg-main px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
      {t('nav.skip')}
    </a>
  );
}
