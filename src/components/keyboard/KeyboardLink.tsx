'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    guide: 'የአማርኛ ኪቦርድ መመሪያ',
    keyboard: 'ኪቦርድ',
  },
  {
    guide: 'Amharic keyboard guide',
    keyboard: 'Keyboard',
  },
);


/** A small button to the keyboard guide, shown next to the restart button. */
export function KeyboardLink() {
  const T = useText(TEXT);
  return (
    <Link href="/keyboard" className="config-button icon-trigger flex items-center gap-1.5" title={T.guide} aria-label="Amharic keyboard guide">
      <Icon name="keyboard" size={18} motion="hover" />
      <span className="hidden text-sm sm:inline">{T.keyboard}</span>
    </Link>
  );
}
