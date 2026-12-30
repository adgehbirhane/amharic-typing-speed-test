'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Settings, Sun, X } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useStoredValue } from '@/hooks/useStoredValue';
import { currentStreak, getActivity } from '@/lib/storage';
import { Icon } from '@/components/icons/Icon';
import { LevelPill } from '@/components/achievements/LevelPill';

function readStreak() {
  return currentStreak(getActivity());
}

export const NAV_LINKS = [
  { href: '/', label: 'ፈተና' },
  { href: '/lessons', label: 'ትምህርት' },
  { href: '/daily', label: 'ዕለታዊ' },
  { href: '/games', label: 'ጨዋታዎች' },
  { href: '/progress', label: 'እድገት' },
  { href: '/about', label: 'ስለ ፈተናው' },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const streak = useStoredValue(readStreak, 0);

  return (
    <header className="w-full px-4 pt-4 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="group flex items-center gap-2" onClick={() => setOpen(false)}>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sub-alt text-lg font-bold text-main">አ</span>
              <span className="flex flex-col">
                <span className="text-lg font-medium text-main transition-opacity group-hover:opacity-80">አማርኛን እንጻፍ</span>
                <span className="-mt-1 hidden text-xs text-sub sm:block">አማርኛን በፍጥነት እንጻፍ</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`config-button ${isActive(pathname, link.href) ? 'active' : ''}`}
                  aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1">
            <LevelPill />
            {streak > 0 && (
              <Link href="/progress" className="config-button flex items-center gap-1 px-2" title="ተከታታይ የልምምድ ቀናት" aria-label={`${streak} day streak`}>
                <Icon name="flame" size={16} motion="enter loop" className="text-main" />
                <span className="tabular-nums">{streak}</span>
              </Link>
            )}
            <Link
              href="/settings"
              className={`config-button flex items-center p-2 ${isActive(pathname, '/settings') ? 'active' : ''}`}
              aria-label="Settings"
              title="ቅንብሮች"
            >
              <Settings size={16} />
            </Link>
            <button type="button" onClick={toggleTheme} className="config-button flex items-center gap-2" aria-label="Toggle theme">
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              <span className="hidden sm:inline">{theme === 'light' ? 'ጨለማ' : 'ብሩህ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="config-button p-2 md:hidden"
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-3 overflow-hidden border-t border-sub-alt md:hidden"
              aria-label="Main"
            >
              <div className="flex flex-col py-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`config-button py-3 text-left ${isActive(pathname, link.href) ? 'active' : ''}`}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
