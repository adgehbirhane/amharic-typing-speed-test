import React from 'react';
import Link from 'next/link';
import { Github, MessageSquareWarning } from 'lucide-react';

const REPO_URL = 'https://github.com/adgehbirhane/amharic-typing-speed-test';

const LINKS = [
  { href: '/about', label: 'ስለ ፈተናው' },
  { href: '/keyboard', label: 'የኪቦርድ መመሪያ' },
  { href: '/settings', label: 'ቅንብሮች' },
  { href: '/about#privacy', label: 'ግላዊነት' },
];

export function Footer() {
  return (
    <footer className="w-full pb-6 pt-12">
      <div className="page-gutter">
        <div className="flex flex-col gap-4 border-t border-sub-alt pt-6 text-sm text-sub md:flex-row md:items-center md:justify-between">
          <nav className="-ml-2 flex flex-wrap items-center gap-x-1 gap-y-1" aria-label="Footer">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="config-button text-sm">
                {link.label}
              </Link>
            ))}
            <a href={REPO_URL} className="config-button flex items-center gap-1.5 text-sm" target="_blank" rel="noopener noreferrer">
              <Github size={15} /> GitHub
            </a>
            <a href={`${REPO_URL}/issues`} className="config-button flex items-center gap-1.5 text-sm" target="_blank" rel="noopener noreferrer">
              <MessageSquareWarning size={15} /> ችግር ሪፖርት
            </a>
          </nav>
          <p className="flex items-center gap-1">
            በ
            <a href="https://belay.et" target="_blank" rel="noopener noreferrer" className="text-main hover:underline">
              Belay Birhanu
            </a>
            የተሰራ · © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
