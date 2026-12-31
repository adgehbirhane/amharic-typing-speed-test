'use client';

import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { Icon } from '@/components/icons/Icon';
import { PageHeader } from '@/components/layout/PageHeader';
import { useOnline } from '@/hooks/useOnline';
import {
  accountsAvailable,
  GOOGLE_SIGN_IN,
  lastSyncedAt,
  sendSignInLink,
  signInWithGoogle,
  signOut,
  syncNow,
  type LinkResult,
} from '@/lib/sync/account';
import { useAccount } from './useAccount';

const WHAT_SYNCS = ['የፈተና ታሪክና ክብረ ወሰኖች', 'ተከታታይ ቀናትና ዕለታዊ ግብ', 'የፊደል ትምህርት ደረጃ', 'የፊደል ስህተትና ፍጥነት መረጃ', 'የጨዋታ ውጤቶችና ባጆች', 'ቅንብሮች'];

function timeAgo(ms: number): string {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return 'አሁን';
  if (s < 3600) return `ከ${Math.round(s / 60)} ደቂቃ በፊት`;
  if (s < 86400) return `ከ${Math.round(s / 3600)} ሰዓት በፊት`;
  return new Date(ms).toLocaleString();
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

function SignedOut() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | LinkResult>('idle');
  const online = useOnline();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setState(await sendSignInLink(email));
  };

  if (state === 'sent') {
    return (
      <div className="panel text-center" role="status" data-testid="link-sent">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-main/12 text-main">
          <Mail size={22} />
        </span>
        <h2 className="mt-3 text-lg font-semibold text-text">ኢሜይልዎን ይመልከቱ</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-sub">
          ወደ <span className="text-text">{email.trim()}</span> የመግቢያ ሊንክ ልከናል። ሊንኩን በዚሁ መሣሪያ ላይ ይክፈቱት። ካላገኙት በSpam አቃፊ ውስጥ ይፈልጉ።
        </p>
        <button type="button" className="config-button mt-3 text-sm" onClick={() => setState('idle')}>
          ሌላ ኢሜይል ይጠቀሙ
        </button>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2 className="font-semibold text-text">ይግቡ ወይም አካውንት ይክፈቱ</h2>
      <p className="mt-1 text-sm text-sub">የይለፍ ቃል አያስፈልግም፤ ወደ ኢሜይልዎ የመግቢያ ሊንክ እንልካለን። እስከዛሬ በዚህ መሣሪያ ያደረጉት ሁሉ ወደ አካውንትዎ ይገባል።</p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="account-email">
          Email
        </label>
        <input
          id="account-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== 'idle' && state !== 'sending') setState('idle');
          }}
          placeholder="you@example.com"
          aria-invalid={state === 'invalid'}
          className="min-w-0 flex-1 rounded-lg border border-sub-alt bg-bg px-3 py-2.5 text-text outline-none focus:border-main"
        />
        <button type="submit" className="btn-primary" disabled={state === 'sending' || !online}>
          {state === 'sending' ? 'እየላክን ነው…' : 'የመግቢያ ሊንክ ላክ'}
        </button>
      </form>
      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {!online && <span className="text-sub">ለመግባት ከኢንተርኔት ጋር ይገናኙ።</span>}
        {online && state === 'invalid' && <span className="text-error">ትክክለኛ የኢሜይል አድራሻ ያስገቡ።</span>}
        {online && state === 'failed' && <span className="text-error">ሊንኩን መላክ አልተቻለም። ትንሽ ቆይተው ይሞክሩ።</span>}
      </p>
      {GOOGLE_SIGN_IN && (
        <>
          <div className="my-4 flex items-center gap-3 text-xs text-sub" aria-hidden="true">
            <span className="h-px flex-1 bg-sub-alt" /> ወይም <span className="h-px flex-1 bg-sub-alt" />
          </div>
          <button type="button" className="btn-secondary w-full" disabled={!online} onClick={() => void signInWithGoogle()}>
            <GoogleMark /> በGoogle ይግቡ
          </button>
        </>
      )}
    </div>
  );
}

function SignedIn({ email }: { email: string }) {
  const [synced, setSynced] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'syncing' | 'failed'>('idle');
  const online = useOnline();

  useEffect(() => setSynced(lastSyncedAt()), []);

  const sync = async () => {
    setState('syncing');
    try {
      await syncNow();
      setSynced(lastSyncedAt());
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-main text-lg font-semibold uppercase text-bg" aria-hidden="true">
            {email[0]}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-text">{email}</p>
            <p className="text-sm text-sub" aria-live="polite" data-testid="sync-state">
              {!online
                ? 'ከኢንተርኔት ጋር ሲገናኙ ይመሳሰላል'
                : state === 'syncing'
                  ? 'እየተመሳሰለ ነው…'
                  : state === 'failed'
                    ? 'ማመሳሰል አልተቻለም'
                    : synced
                      ? `ተመሳስሏል · ${timeAgo(synced)}`
                      : 'ገና አልተመሳሰለም'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={sync} disabled={state === 'syncing' || !online}>
            አሁን አመሳስል
          </button>
          <button type="button" className="btn-secondary" onClick={() => void signOut()}>
            ውጣ
          </button>
        </div>
      </div>
      <p className="mt-4 text-sm text-sub">በዚህ አካውንት የሚገቡበት እያንዳንዱ መሣሪያ ተመሳሳይ እድገት ያሳያል። ከወጡ በኋላም ውጤቶችዎ በዚህ መሣሪያ ላይ ይቆያሉ።</p>
    </div>
  );
}

export function AccountPage() {
  const account = useAccount();
  const available = accountsAvailable();

  return (
    <div className="page page-gutter page-narrow space-y-4">
      <PageHeader icon="shield" title="አካውንት" subtitle="በስልክዎ፣ በኮምፒውተርዎ እና በሌላ ማንኛውም መሣሪያ ላይ እድገትዎን አንድ ላይ ይያዙ።" />

      {!available ? (
        <div className="panel" data-testid="accounts-unavailable">
          <p className="text-text">አካውንት መክፈት ገና አልተከፈተም።</p>
          <p className="mt-1 text-sm text-sub">እስከዚያው ሁሉም ውጤቶችዎ በዚህ መሣሪያ ላይ ደህንነታቸው ተጠብቆ ይቀመጣሉ፤ ያለ አካውንትም ሁሉንም መጠቀም ይችላሉ።</p>
        </div>
      ) : account === undefined ? (
        <div className="panel space-y-3" aria-label="Loading">
          <div className="h-5 w-1/2 animate-pulse rounded bg-sub-alt motion-reduce:animate-none" />
          <div className="h-10 animate-pulse rounded bg-sub-alt motion-reduce:animate-none" />
        </div>
      ) : account ? (
        <SignedIn email={account.email} />
      ) : (
        <SignedOut />
      )}

      <div className="panel">
        <h2 className="mb-2 flex items-center gap-2 font-semibold text-text">
          <Icon name="check" size={18} motion="enter" className="text-main" /> የሚመሳሰሉት
        </h2>
        <ul className="grid gap-1.5 text-sm text-text sm:grid-cols-2">
          {WHAT_SYNCS.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-main" aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-sub">ኢሜይልዎ ለመግቢያ ብቻ ያገለግላል፤ ለሌሎች አይታይም። በሰንጠረዦች ላይ የሚታየው የመረጡት ስም ብቻ ነው።</p>
      </div>
    </div>
  );
}
