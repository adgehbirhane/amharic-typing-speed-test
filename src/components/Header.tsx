'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/hooks/useLocalStorage';

export function Header() {
  const [theme, toggleTheme] = useTheme();

  return (
    <header 
      className="border-b"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--card-bg)'
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <h1 
                className="text-xl font-bold amharic-text"
                style={{ color: 'var(--text-primary)' }}
              >
                አማርኛ የመተየብ ፍጥነት ፈተና
              </h1>
              <span 
                className="ml-2 text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                Amharic Typing Speed Test
              </span>
            </Link>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              href="/" 
              className="transition-colors hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              Home
            </Link>
            <Link 
              href="/test" 
              className="transition-colors hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              Full Test
            </Link>
            <Link 
              href="/leaderboard" 
              className="transition-colors hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              Leaderboard
            </Link>
          </nav>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md transition-colors hover:opacity-80"
              style={{ backgroundColor: 'var(--surface-hover)' }}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" style={{ color: 'var(--text-primary)' }}>
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" style={{ color: 'var(--text-primary)' }}>
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
