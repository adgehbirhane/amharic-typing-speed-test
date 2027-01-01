'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { AccountMenu } from '@/components/AccountMenu';
import { BrandMark } from '@/components/BrandMark';
import { useStoredValue } from '@/hooks/useStoredValue';
import { currentStreak, getActivity } from '@/lib/storage';
import { Icon, type IconName } from '@/components/icons/Icon';
import { LevelPill } from '@/components/achievements/LevelPill';
import { useT } from '@/hooks/useT';
import type { MessageKey } from '@/lib/i18n/messages';

function readStreak() {
  return currentStreak(getActivity());
}

/** The main sections, in the order people use them. */
export const NAV_LINKS: { href: string; key: MessageKey; icon: IconName }[] = [
  { href: '/', key: 'nav.test', icon: 'keyboard' },
  { href: '/lessons', key: 'nav.lessons', icon: 'trend' },
  { href: '/daily', key: 'nav.daily', icon: 'calendar' },
  { href: '/leaderboard', key: 'nav.leaderboard', icon: 'trophy' },
  { href: '/games', key: 'nav.games', icon: 'car' },
  { href: '/progress', key: 'nav.progress', icon: 'target' },
];

/** Shown in the phone menu, under the main sections. */
const MORE_LINKS: { href: string; key: MessageKey }[] = [
  { href: '/custom', key: 'nav.custom' },
  { href: '/keyboard', key: 'nav.keyboard' },
  { href: '/about', key: 'nav.about' },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function Header() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const streak = useStoredValue(readStreak, 0);
  const { t } = useT();

  // Close the phone menu after moving to another page.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="w-full pt-3 sm:pt-5">
      <div className="page-gutter">
        <div className="flex h-12 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4 xl:gap-8">
            <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="አማርኛን እንጻፍ, home">
              <BrandMark size={38} className="transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
              <span className="flex flex-col leading-tight">
                <span className="text-[1.05rem] font-semibold text-text transition-colors group-hover:text-main">አማርኛን እንጻፍ</span>
                <span className="hidden text-[0.7rem] tracking-wide text-sub sm:block">{t('header.tagline')}</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`nav-link ${active ? 'active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {t(link.key)}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {/* The level has its own place on the progress page; on narrow phones the top bar keeps to the essentials. */}
            <span className="hidden min-[400px]:contents">
              <LevelPill />
            </span>
            {streak > 0 && (
              <Link href="/progress" className="config-button flex items-center gap-1 px-2" title={t('header.streak')} aria-label={`${streak} day streak`}>
                <Icon name="flame" size={17} motion="enter loop" className="text-main" />
                <span className="text-sm tabular-nums">{streak}</span>
              </Link>
            )}
            <AccountMenu />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="config-button flex p-2 lg:hidden"
              aria-label="Menu"
              aria-expanded={open}
              aria-controls="phone-menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="phone-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 overflow-hidden rounded-2xl border border-sub-alt bg-bg lg:hidden"
              aria-label="Main"
            >
              <div className="grid grid-cols-2 gap-1 p-2 sm:grid-cols-3">
                {NAV_LINKS.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-3 text-[0.95rem] transition-colors ${active ? 'bg-main/12 text-main' : 'text-text hover:bg-sub-alt/60'}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                    >
                      <Icon name={link.icon} size={18} motion="enter" className={active ? 'text-main' : 'text-sub'} />
                      {t(link.key)}
                    </Link>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-1 border-t border-sub-alt px-2 py-2">
                {MORE_LINKS.map((link) => (
                  <Link key={link.href} href={link.href} className="config-button text-sm" onClick={() => setOpen(false)}>
                    {t(link.key)}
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
