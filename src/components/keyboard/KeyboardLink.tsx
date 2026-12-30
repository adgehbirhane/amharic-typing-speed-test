import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';

/** A small button to the keyboard guide, shown next to the restart button. */
export function KeyboardLink() {
  return (
    <Link href="/keyboard" className="config-button icon-trigger flex items-center gap-1.5" title="የአማርኛ ኪቦርድ መመሪያ" aria-label="Amharic keyboard guide">
      <Icon name="keyboard" size={18} motion="hover" />
      <span className="hidden text-sm sm:inline">ኪቦርድ</span>
    </Link>
  );
}
