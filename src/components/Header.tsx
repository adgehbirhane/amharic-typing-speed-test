'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/components/ThemeProvider';

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="py-6 w-full">
      <div className="flex justify-between">
        {/* Logo */}
        <nav className="hidden md:flex items-center gap-2">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sub-alt flex items-center justify-center">
                <span className="text-main font-bold text-lg">አ</span>
              </div>
              <div className="flex flex-col">
                <span className="text-main font-medium text-lg group-hover:opacity-80 transition-opacity">
                  typeAmharic
                </span>
                <span className="text-sub text-xs -mt-1">
                  አማርኛን በፍጥነት እንጻፍ
                </span>
              </div>
            </div>
          </Link>

          {/* Navigation */}
          <Link
            href="/"
            className="config-button"
          >
            test
          </Link>
          <Link
            href="/leaderboard"
            className="config-button"
          >
            leaderboard
          </Link>
          <Link
            href="/about"
            className="config-button"
          >
            about
          </Link>
        </nav>

        {/* Theme Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="config-button flex items-center gap-2"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
                <span className="hidden sm:inline">dark</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
                <span className="hidden sm:inline">light</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}