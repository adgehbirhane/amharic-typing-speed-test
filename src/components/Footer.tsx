import React from 'react';
import Link from 'next/link';
import { Github, MessageSquareWarning } from 'lucide-react';

const REPO_URL = 'https://github.com/adgehbirhane/amharic-typing-speed-test';

export function Footer() {
  return (
    <footer className="w-full px-4 pb-6 pt-10 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 border-t border-sub-alt pt-6 text-sm text-sub sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2">
          <a href={REPO_URL} className="config-button flex items-center gap-1" target="_blank" rel="noopener noreferrer">
            <Github size={16} /> GitHub
          </a>
          <a href={`${REPO_URL}/issues`} className="config-button flex items-center gap-1" target="_blank" rel="noopener noreferrer">
            <MessageSquareWarning size={16} /> ችግር ሪፖርት
          </a>
          <Link href="/keyboard" className="config-button">
            ኪቦርድ
          </Link>
          <Link href="/about#privacy" className="config-button">
            ግላዊነት
          </Link>
        </div>
        <p className="flex items-center gap-1">
          በ
          <a href="https://belay.et" target="_blank" rel="noopener noreferrer" className="text-main hover:underline">
            Belay Birhanu
          </a>
          የተሰራ · © {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
