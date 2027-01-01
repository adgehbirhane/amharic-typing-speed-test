'use client';

import React from 'react';
import Link from 'next/link';
import { Github, MessageSquareWarning } from 'lucide-react';
import { useT } from '@/hooks/useT';
import type { MessageKey } from '@/lib/i18n/messages';

const REPO_URL = 'https://github.com/adgehbirhane/amharic-typing-speed-test';

const LINKS: { href: string; key: MessageKey }[] = [
  { href: '/about', key: 'nav.about' },
  { href: '/keyboard', key: 'nav.keyboard' },
  { href: '/settings', key: 'nav.settings' },
  { href: '/privacy', key: 'nav.privacy' },
  { href: '/terms', key: 'nav.terms' },
];

export function Footer() {
  const { t } = useT();
  return (
    <footer className="w-full pb-6 pt-12">
      <div className="page-gutter">
        <div className="flex flex-col gap-4 border-t border-sub-alt pt-6 text-sm text-sub md:flex-row md:items-center md:justify-between">
          <nav className="-ml-2 flex flex-wrap items-center gap-x-1 gap-y-1" aria-label="Footer">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="config-button text-sm">
                {t(link.key)}
              </Link>
            ))}
            <a href={REPO_URL} className="config-button flex items-center gap-1.5 text-sm" target="_blank" rel="noopener noreferrer">
              <Github size={15} /> GitHub
            </a>
            <a href={`${REPO_URL}/issues`} className="config-button flex items-center gap-1.5 text-sm" target="_blank" rel="noopener noreferrer">
              <MessageSquareWarning size={15} /> {t('nav.report')}
            </a>
          </nav>
          <p className="flex items-center gap-2 md:order-first">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-main text-sm font-bold leading-none text-bg" aria-hidden="true">
              አ
            </span>
            <span>
              © {new Date().getFullYear()} {t('footer.brand')}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
