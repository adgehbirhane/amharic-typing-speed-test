'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useT } from '@/hooks/useT';

/** The way back to the games list, for game pages that use the plain page header. */
export function BackToGames() {
  const { t } = useT();
  return (
    <Link href="/games" className="config-button inline-flex items-center gap-1.5">
      <ArrowLeft size={16} aria-hidden="true" />
      {t('nav.games')}
    </Link>
  );
}
