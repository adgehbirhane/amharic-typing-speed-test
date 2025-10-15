'use client';

import React from 'react';
import Link from 'next/link';
import { Github, GitPullRequest } from 'lucide-react';

export function Footer() {
  return (
    <footer className="py-4 px-6 w-full relative flex flex-row justify-center">
      <div className="w-full py-4 max-w-6xl mx-auto px-6">
        {/* Main footer content - matching header layout */}
        <div className="flex flex-col md:flex-row justify-around items-center gap-4">
          {/* Left side - Links with icons */}
          <div className="flex items-center gap-6">
            <Link
              href="https://github.com/adgehbirhane/amharic-typing-speed-test"
              className="config-button text-sm flex items-center gap-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} />
              Github
            </Link>
            <Link
              href="https://github.com/adgehbirhane/amharic-typing-speed-test/issues"
              className="config-button text-sm flex items-center gap-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitPullRequest size={16} />
              Issues
            </Link>
          </div>

          {/* Center - Logo/Brand */}
          <div className="text-center">
            <p className="text-sub text-sm amharic-text">
              አማርኛን በፍጥነት እንጻፍ
            </p>
          </div>

          {/* Right side - Additional links with icons */}
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="config-button text-sm flex items-center gap-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="config-button text-sm flex items-center gap-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms
            </Link>
          </div>
        </div>

        {/* Bottom text */}
        <div className="text-center mt-6 pt-6 border-t border-sub-alt">
          <p className="text-sub text-sm flex items-center justify-center gap-1">
            Inspired by<Link href="https://belaybirhanu.netlify.app/" target='_blank' className="config-button flex items-center">Belay Birhanu</Link>&copy; 2025
          </p>
        </div>
      </div>
    </footer>
  );
}