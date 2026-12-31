'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Settings, Sun, UserRound, X } from 'lucide-react';
import { useAccount } from '@/components/account/useAccount';
import { accountsAvailable } from '@/lib/sync/account';
import { useTheme } from '@/components/ThemeProvider';
import { useStoredValue } from '@/hooks/useStoredValue';
import { currentStreak, getActivity } from '@/lib/storage';
import { Icon, type IconName } from '@/components/icons/Icon';
import { LevelPill } from '@/components/achievements/LevelPill';
import { useT } from '@/hooks/useT';
import { setOptions } from '@/lib/options';
import type { MessageKey } from '@/lib/i18n/messages';

function readStreak() {
  return currentStreak(getActivity());
}

/** The main sections, in the order people use them. */
export const NAV_LINKS: { href: string; key: MessageKey; icon: IconName }[] = [
  { href: '/', key: 'nav.test', icon: 'keyboard' },
  { href: '/lessons', key: 'nav.lessons', icon: 'trend' },
  { href: '/daily', key: 'nav.daily', icon: 'calendar' },
  { href: '/race', key: 'nav.race', icon: 'swords' },
  { href: '/leaderboard', key: 'nav.leaderboard', icon: 'trophy' },
  { href: '/games', key: 'nav.games', icon: 'car' },
  { href: '/progress', key: 'nav.progress', icon: 'target' },
];

/** Shown in the phone menu, under the main sections. */
const MORE_LINKS: { href: string; key: MessageKey }[] = [
  { href: '/account', key: 'nav.account' },
  { href: '/custom', key: 'nav.custom' },
  { href: '/settings', key: 'nav.settings' },
  { href: '/keyboard', key: 'nav.keyboard' },
  { href: '/about', key: 'nav.about' },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const streak = useStoredValue(readStreak, 0);
  const account = useAccount();
  const { t, locale } = useT();

  // Close the phone menu after moving to another page.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="w-full pt-3 sm:pt-5">
      <div className="page-gutter">
        <div className="flex h-12 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4 xl:gap-8">
            <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="አማርኛን እንጻፍ, home">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-main text-xl font-bold leading-none text-bg">አ</span>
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

          <div className="flex shrink-0 items-center gap-0.5">
            <LevelPill />
            {streak > 0 && (
              <Link href="/progress" className="config-button flex items-center gap-1 px-2" title={t('header.streak')} aria-label={`${streak} day streak`}>
                <Icon name="flame" size={17} motion="enter loop" className="text-main" />
                <span className="text-sm tabular-nums">{streak}</span>
              </Link>
            )}
            <Link
              href="/settings"
              className={`config-button hidden p-2 sm:flex ${isActive(pathname, '/settings') ? 'text-main' : ''}`}
              aria-label="Settings"
              title={t('nav.settings')}
            >
              <Settings size={18} />
            </Link>
            {accountsAvailable() && (
              <Link
                href="/account"
                className={`config-button flex items-center p-2 ${isActive(pathname, '/account') ? 'text-main' : ''}`}
                aria-label={account ? `Account: ${account.email}` : 'Sign in'}
                title={account ? account.email : t('header.signIn')}
              >
                {account ? (
                  <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-main text-xs font-semibold uppercase text-bg">{account.email[0]}</span>
                ) : (
                  <UserRound size={18} />
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOptions({ locale: locale === 'am' ? 'en' : 'am' })}
              className="lang-switch"
              aria-label={locale === 'am' ? 'Switch to English' : 'ወደ አማርኛ ቀይር'}
              title={locale === 'am' ? 'English' : 'አማርኛ'}
              data-testid="language-switch"
            >
              <span className={locale === 'am' ? 'is-on' : ''} lang="am">
                አማ
              </span>
              <span className={locale === 'en' ? 'is-on' : ''} lang="en">
                EN
              </span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="config-button flex p-2"
              aria-label="Toggle theme"
              title={theme === 'light' ? t('header.darkTheme') : t('header.lightTheme')}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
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
