'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/components/ThemeProvider';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="py-4 px-6 w-full relative flex flex-row justify-center">
      <div className="w-full py-4 max-w-6xl mx-auto px-6">
        <div className="flex justify-between items-center">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sub-alt flex items-center justify-center">
                  <span className="text-main font-bold text-lg">አ</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-main font-medium text-lg group-hover:opacity-80 transition-opacity">
                    አማርኛን እንጻፍ
                  </span>
                  <span className="text-sub text-xs -mt-1 hidden sm:block">
                    አማርኛን በፍጥነት እንጻፍ
                  </span>
                </div>
              </div>
            </Link>
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              <Link href="/" className="config-button">
                ፈተና
              </Link>
              <Link href="/leaderboard" className="config-button">
                ውጤት ሰንጠረዥ
              </Link>
              <Link href="/about" className="config-button">
                ስለ ፈተናው
              </Link>
            </nav>
          </div>


          {/* Desktop Theme Toggle & Mobile Menu Button */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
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
                  <span className="hidden sm:inline">ጨለማ</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                  </svg>
                  <span className="hidden sm:inline">ብሩህ</span>
                </>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden config-button p-2"
              aria-label="Toggle mobile menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-4 py-4 border-t border-sub-alt/20"
            >
              <div className="flex flex-col gap-2">
                <Link
                  href="/"
                  className="config-button text-left py-3"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  ፈተና
                </Link>
                <Link
                  href="/leaderboard"
                  className="config-button text-left py-3"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  ውጤት ሰንጠረዥ
                </Link>
                <Link
                  href="/about"
                  className="config-button text-left py-3"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  ስለ ፈተናው
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}