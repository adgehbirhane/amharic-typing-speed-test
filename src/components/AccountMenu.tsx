'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Monitor, Moon, Settings, Sun, UserRound } from 'lucide-react';
import { useAccount } from '@/components/account/useAccount';
import { Avatar } from '@/components/account/Avatar';
import { accountsAvailable, signOut } from '@/lib/sync/account';
import { useTheme } from '@/components/ThemeProvider';
import { DEFAULT_DARK, DEFAULT_LIGHT } from '@/lib/themes';
import { setOptions } from '@/lib/options';
import { useT } from '@/hooks/useT';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    open: 'የአካውንት እና የማሳያ ምርጫዎች',
    signIn: 'ይግቡ',
    signInText: 'እድገትዎን በሁሉም መሣሪያ ላይ ያስቀምጡ።',
    guest: 'እንግዳ',
    account: 'አካውንት',
    settings: 'ሁሉም ቅንብሮች',
    language: 'ቋንቋ',
    theme: 'ገጽታ',
    light: 'ብሩህ',
    dark: 'ጨለማ',
    system: 'እንደ መሣሪያው',
    signOut: 'ውጣ',
  },
  {
    open: 'Account and display options',
    signIn: 'Sign in',
    signInText: 'Keep your progress on every device.',
    guest: 'Guest',
    account: 'Account',
    settings: 'All settings',
    language: 'Language',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    signOut: 'Sign out',
  },
);

type Scheme = 'light' | 'dark' | 'system';

/** A row of two or three choices, announced as one radio group. */
function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
  testId,
}: {
  label: string;
  value: V;
  options: { value: V; label: string; icon?: React.ReactNode; lang?: string }[];
  onChange: (v: V) => void;
  testId?: string;
}) {
  const labelId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (from: number, step: number) => {
    const next = (from + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div className="px-3 py-2">
      <p id={labelId} className="mb-1.5 text-xs font-medium text-sub">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="segmented" data-testid={testId}>
        {options.map((o, i) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              lang={o.lang}
              className={on ? 'is-on' : ''}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  move(i, 1);
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  move(i, -1);
                }
              }}
            >
              {o.icon}
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * One place for the account, language and theme, the way most products group them, in place
 * of a row of look-alike icons. The button shows the Google photo once signed in.
 */
export function AccountMenu() {
  const T = useText(TEXT);
  const { locale } = useT();
  const { choice, theme, setTheme } = useTheme();
  const account = useAccount();
  const accounts = accountsAvailable();
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Close after moving to another page.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    // Move focus into the menu so keyboard users land on its first choice.
    const first = panelRef.current?.querySelector<HTMLElement>('a[href], button:not([tabindex="-1"])');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close(true);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close(false);
    };
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof Node && !wrapRef.current?.contains(e.target)) close(false);
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('focusin', onFocus);
    };
  }, [open, close]);

  const scheme: Scheme = choice === 'system' ? 'system' : theme;
  const pickScheme = (s: Scheme) => setTheme(s === 'system' ? 'system' : s === 'light' ? DEFAULT_LIGHT : DEFAULT_DARK);
  const signedIn = Boolean(accounts && account);
  const buttonLabel = signedIn && account ? `${T.open}: ${account.name ?? account.email}` : T.open;

  return (
    <div
      className="relative"
      ref={wrapRef}
      // Keys pressed in the menu belong to it, not to the page's shortcuts (such as Tab for the
      // next test on the results screen). Stopping them here, after the menu's own handlers,
      // keeps them from reaching the page's listeners.
      onKeyDown={(e) => {
        if (open) e.stopPropagation();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`account-trigger ${open ? 'is-open' : ''}`}
        aria-label={buttonLabel}
        aria-expanded={open}
        aria-controls={panelId}
        title={T.open}
        data-testid="account-menu-button"
      >
        {signedIn && account ? (
          <Avatar account={account} size={26} />
        ) : (
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-sub-alt text-sub">
            <UserRound size={16} aria-hidden="true" />
          </span>
        )}
        <ChevronDown size={14} aria-hidden="true" className={`hidden text-sub transition-transform duration-200 motion-reduce:transition-none sm:block ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id={panelId}
            role="group"
            aria-label={T.open}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="account-panel"
            data-testid="account-menu"
          >
            {accounts && (
              <div className="border-b border-sub-alt p-3">
                {signedIn && account ? (
                  <Link href="/account" className="menu-row -m-1.5 gap-3 p-1.5" onClick={() => close(false)}>
                    <Avatar account={account} size={38} />
                    <span className="min-w-0 text-left">
                      <span className="block truncate font-medium text-text">{account.name ?? account.email}</span>
                      {account.name && <span className="block truncate text-xs text-sub">{account.email}</span>}
                    </span>
                  </Link>
                ) : (
                  <div>
                    <p className="text-sm font-medium text-text">{account === undefined ? '…' : T.guest}</p>
                    <p className="mt-0.5 text-xs text-sub">{T.signInText}</p>
                    <Link href="/account" className="btn-primary mt-2.5 w-full !py-2 text-sm" onClick={() => close(false)}>
                      {T.signIn}
                    </Link>
                  </div>
                )}
              </div>
            )}

            <Segmented
              label={T.language}
              value={locale}
              onChange={(v) => setOptions({ locale: v })}
              testId="language-switch"
              options={[
                { value: 'am', label: 'አማርኛ', lang: 'am' },
                { value: 'en', label: 'English', lang: 'en' },
              ]}
            />
            <Segmented
              label={T.theme}
              value={scheme}
              onChange={pickScheme}
              testId="theme-switch"
              options={[
                { value: 'light', label: T.light, icon: <Sun size={14} aria-hidden="true" /> },
                { value: 'dark', label: T.dark, icon: <Moon size={14} aria-hidden="true" /> },
                { value: 'system', label: T.system, icon: <Monitor size={14} aria-hidden="true" /> },
              ]}
            />

            <div className="mt-1 border-t border-sub-alt p-1.5">
              <Link
                href="/settings"
                className={`menu-row gap-2.5 px-2.5 py-2 text-sm ${pathname.startsWith('/settings') ? 'text-main' : 'text-text'}`}
                onClick={() => close(false)}
              >
                <Settings size={16} aria-hidden="true" className="text-sub" /> {T.settings}
              </Link>
              {signedIn && (
                <button
                  type="button"
                  className="menu-row w-full gap-2.5 px-2.5 py-2 text-sm text-text"
                  onClick={() => {
                    close(true);
                    void signOut();
                  }}
                >
                  <LogOut size={16} aria-hidden="true" className="text-sub" /> {T.signOut}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
