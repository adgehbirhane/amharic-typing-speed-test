'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { Icon } from '@/components/icons/Icon';
import { PageHeader } from '@/components/layout/PageHeader';
import { useOnline } from '@/hooks/useOnline';
import {
  accountsAvailable,
  deleteAccount,
  GOOGLE_SIGN_IN,
  autoSyncOn,
  lastSyncedAt,
  lastSyncSummary,
  needsChoice,
  setAutoSync,
  type SyncChoice,
  sendSignInLink,
  signInError,
  signInWithGoogle,
  signOut,
  syncNow,
  type LinkResult,
} from '@/lib/sync/account';
import { useAccount } from './useAccount';
import { Avatar } from './Avatar';
import { Switch } from '@/components/ui/Switch';
import { useStoredValue } from '@/hooks/useStoredValue';
import type { Account } from '@/lib/sync/account';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    sync1: 'የፈተና ታሪክና ክብረ ወሰኖች',
    sync2: 'ተከታታይ ቀናትና ዕለታዊ ግብ',
    sync3: 'የፊደል ትምህርት ደረጃ',
    sync4: 'የፊደል ስህተትና ፍጥነት መረጃ',
    sync5: 'የጨዋታ ውጤቶች፣ የቅርስ ጉዞ ማኅተሞችና ባጆች',
    sync6: 'ቅንብሮች',
    now: 'አሁን',
    minutes: (n: number) => `ከ${n} ደቂቃ በፊት`,
    hours: (n: number) => `ከ${n} ሰዓት በፊት`,
    checkMail: 'ኢሜይልዎን ይመልከቱ',
    sentTo: 'ወደ',
    sentText: ' የመግቢያ ሊንክ ልከናል። ሊንኩን በዚሁ መሣሪያ ላይ ይክፈቱት። ካላገኙት በSpam አቃፊ ውስጥ ይፈልጉ።',
    otherEmail: 'ሌላ ኢሜይል ይጠቀሙ',
    signInTitle: 'ይግቡ ወይም አካውንት ይክፈቱ',
    signInText: 'የይለፍ ቃል አያስፈልግም፤ ወደ ኢሜይልዎ የመግቢያ ሊንክ እንልካለን። እስከዛሬ በዚህ መሣሪያ ያደረጉት ሁሉ ወደ አካውንትዎ ይገባል።',
    sending: 'እየላክን ነው…',
    send: 'የመግቢያ ሊንክ ላክ',
    offline: 'ለመግባት ከኢንተርኔት ጋር ይገናኙ።',
    invalid: 'ትክክለኛ የኢሜይል አድራሻ ያስገቡ።',
    failed: 'ሊንኩን መላክ አልተቻለም። ትንሽ ቆይተው ይሞክሩ።',
    or: 'ወይም',
    google: 'በGoogle ይቀጥሉ',
    googleTitle: 'ይግቡ',
    googleText: 'በGoogle አካውንትዎ በአንድ ጠቅታ ይግቡ። እስከዛሬ በዚህ መሣሪያ ያደረጉት ሁሉ ወደ አካውንትዎ ይገባል፤ በማንኛውም መሣሪያ ላይ ይቀጥሉ።',
    opening: 'ወደ Google እየሄድን ነው…',
    googleFailed: 'ወደ Google መሄድ አልተቻለም። ትንሽ ቆይተው ይሞክሩ።',
    useEmail: 'በኢሜይል ሊንክ ይግቡ',
    emailTitle: 'በኢሜይል ይግቡ',
    returned: (message: string) => `መግባት አልተሳካም፦ ${message}`,
    agreeBefore: 'በመግባትዎ በ',
    agreeTerms: 'የአጠቃቀም ደንቦች',
    agreeMid: ' ይስማማሉ፤ መረጃዎን እንዴት እንደምንይዝ በ',
    agreePrivacy: 'የግላዊነት ፖሊሲ',
    agreeAfter: ' ውስጥ ተብራርቷል።',
    deleteTitle: 'አካውንቱን አጥፋ',
    deleteText: 'አካውንትዎ፣ የተመሳሰለው እድገትዎ እና የሰንጠረዥ ውጤቶችዎ ከአገልጋያችን ለዘለቄታው ይጠፋሉ። በዚህ መሣሪያ ላይ ያሉት ውጤቶች ይቆያሉ። ይህ ሊመለስ አይችልም።',
    deleteConfirm: 'አዎ፣ አካውንቴን አጥፋ',
    deleting: 'እያጠፋን ነው…',
    cancel: 'ተው',
    deleteFailed: 'አካውንቱን ማጥፋት አልተቻለም። ትንሽ ቆይተው ይሞክሩ።',
    syncOffline: 'ከኢንተርኔት ጋር ሲገናኙ ይመሳሰላል',
    syncing: 'እየተመሳሰለ ነው…',
    syncFailed: 'ማመሳሰል አልተቻለም',
    synced: (when: string) => `ተመሳስሏል · ${when}`,
    notSynced: 'ገና አልተመሳሰለም',
    syncNow: 'አሁን አመሳስል',
    signOut: 'ውጣ',
    syncTitle: 'ማመሳሰል',
    autoLabel: 'በራሱ አመሳስል',
    autoText: 'ሲተይቡ፣ ሲጫወቱ እና ትምህርት ሲወስዱ እድገትዎ ወደ አካውንትዎ ይቀመጣል። ካጠፉት የዚህ መሣሪያ እድገት «አሁን አመሳስል»ን እስኪጫኑ ድረስ እዚሁ ይቆያል።',
    autoOff: 'በዚህ መሣሪያ ላይ በራሱ ማመሳሰል ጠፍቷል',
    added: (n: number) => `ከዚህ መሣሪያ ${n} ፈተናዎች ወደ አካውንትዎ ገብተዋል።`,
    choiceTitle: 'በዚህ መሣሪያ ላይ የሌላ አካውንት እድገት አለ',
    choiceText: (n: number) => `ይህ መሣሪያ ከዚህ በፊት ከሌላ አካውንት ጋር ተመሳስሎ ነበር፤ ${n} ፈተናዎችን ጨምሮ እድገቱ እዚህ አለ። ምን እንደሚሆን ይምረጡ።`,
    choiceMerge: 'ወደዚህ አካውንት ጨምር',
    choiceReplace: 'የዚህን አካውንት እድገት ብቻ ተጠቀም',
    choiceReplaceNote: 'ሁለተኛው ምርጫ በዚህ መሣሪያ ላይ ያለውን የሌላውን አካውንት እድገት ያስወግዳል፤ በዚያ አካውንት ውስጥ ግን ይቆያል።',
    everyDevice: 'በዚህ አካውንት የሚገቡበት እያንዳንዱ መሣሪያ ተመሳሳይ እድገት ያሳያል። ከወጡ በኋላም ውጤቶችዎ በዚህ መሣሪያ ላይ ይቆያሉ።',
    closed: 'አካውንት መክፈት ገና አልተከፈተም።',
    closedText: 'እስከዚያው ሁሉም ውጤቶችዎ በዚህ መሣሪያ ላይ ደህንነታቸው ተጠብቆ ይቀመጣሉ፤ ያለ አካውንትም ሁሉንም መጠቀም ይችላሉ።',
    whatSyncs: 'የሚመሳሰሉት',
    privacy: 'ኢሜይልዎ ለመግቢያ ብቻ ያገለግላል፤ ለሌሎች አይታይም። በሰንጠረዦች ላይ የሚታየው የመረጡት ስም ብቻ ነው።',
  },
  {
    sync1: 'Test history and records',
    sync2: 'Streak and daily goal',
    sync3: 'Letter lesson progress',
    sync4: 'Letter mistakes and speed',
    sync5: 'Game scores, heritage journey stamps and badges',
    sync6: 'Settings',
    now: 'just now',
    minutes: (n: number) => `${n} min ago`,
    hours: (n: number) => `${n} h ago`,
    checkMail: 'Check your email',
    sentTo: 'We sent a sign-in link to',
    sentText: '. Open it on this device. If you cannot find it, look in your spam folder.',
    otherEmail: 'Use another email',
    signInTitle: 'Sign in or create an account',
    signInText: 'No password needed: we email you a sign-in link. Everything you have done on this device so far goes into your account.',
    sending: 'Sending…',
    send: 'Send sign-in link',
    offline: 'Connect to the internet to sign in.',
    invalid: 'Enter a valid email address.',
    failed: 'Could not send the link. Try again in a little while.',
    or: 'or',
    google: 'Continue with Google',
    googleTitle: 'Sign in',
    googleText: 'Sign in with your Google account in one click. Everything you have done on this device goes into your account, and you can carry on from any device.',
    opening: 'Opening Google…',
    googleFailed: 'Could not open Google sign-in. Try again in a little while.',
    useEmail: 'Sign in with an email link instead',
    emailTitle: 'Sign in with email',
    returned: (message: string) => `Sign-in did not finish: ${message}`,
    agreeBefore: 'By signing in you agree to the ',
    agreeTerms: 'Terms of Use',
    agreeMid: '. How we handle your information is in the ',
    agreePrivacy: 'Privacy Policy',
    agreeAfter: '.',
    deleteTitle: 'Delete account',
    deleteText: 'Your account, synced progress and leaderboard results are deleted from our server for good. Results saved on this device stay. This cannot be undone.',
    deleteConfirm: 'Yes, delete my account',
    deleting: 'Deleting…',
    cancel: 'Cancel',
    deleteFailed: 'Could not delete the account. Try again in a little while.',
    syncOffline: 'Syncs when you are online',
    syncing: 'Syncing…',
    syncFailed: 'Could not sync',
    synced: (when: string) => `Synced · ${when}`,
    notSynced: 'Not synced yet',
    syncNow: 'Sync now',
    signOut: 'Sign out',
    syncTitle: 'Sync',
    autoLabel: 'Sync automatically',
    autoText: 'Your tests, games, lessons and daily challenges are saved to your account as you go. Turn this off to keep this device\u2019s progress here until you press Sync now.',
    autoOff: 'Automatic sync is off on this device',
    added: (n: number) => `${n} ${n === 1 ? 'test' : 'tests'} from this device were added to your account.`,
    choiceTitle: 'This device has progress from another account',
    choiceText: (n: number) => `This device was last synced with a different account, and its progress is still here, including ${n} ${n === 1 ? 'test' : 'tests'}. Choose what happens to it.`,
    choiceMerge: 'Add it to this account',
    choiceReplace: 'Use this account\u2019s progress only',
    choiceReplaceNote: 'The second choice removes the other account\u2019s progress from this device. It stays in that account.',
    everyDevice: 'Every device you sign in to with this account shows the same progress. Your results stay on this device after you sign out.',
    closed: 'Accounts are not open yet.',
    closedText: 'Until then, all your results are kept safely on this device, and everything works without an account.',
    whatSyncs: 'What syncs',
    privacy: 'Your email is used only to sign in and is never shown to others. Leaderboards show only the name you choose.',
  },
);



function timeAgo(ms: number, T: (typeof TEXT)['am']): string {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return T.now;
  if (s < 3600) return T.minutes(Math.round(s / 60));
  if (s < 86400) return T.hours(Math.round(s / 3600));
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

function EmailForm({ showTitle }: { showTitle: boolean }) {
  const T = useText(TEXT);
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
      <div className="text-center" role="status" data-testid="link-sent">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-main/12 text-main">
          <Mail size={22} />
        </span>
        <h2 className="mt-3 text-lg font-semibold text-text">{T.checkMail}</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-sub">
          {T.sentTo} <span className="text-text">{email.trim()}</span>
          {T.sentText}
        </p>
        <button type="button" className="config-button mt-3 text-sm" onClick={() => setState('idle')}>
          {T.otherEmail}
        </button>
      </div>
    );
  }

  return (
    <div>
      {showTitle && (
        <>
          <h2 className="font-semibold text-text">{T.signInTitle}</h2>
          <p className="mt-1 text-sm text-sub">{T.signInText}</p>
        </>
      )}
      <form onSubmit={submit} className={`${showTitle ? 'mt-4' : ''} flex flex-col gap-2 sm:flex-row`}>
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
        <button type="submit" className={showTitle ? 'btn-primary' : 'btn-secondary'} disabled={state === 'sending' || !online}>
          {state === 'sending' ? T.sending : T.send}
        </button>
      </form>
      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {!online && <span className="text-sub">{T.offline}</span>}
        {online && state === 'invalid' && <span className="text-error">{T.invalid}</span>}
        {online && state === 'failed' && <span className="text-error">{T.failed}</span>}
      </p>
    </div>
  );
}

function Agreement() {
  const T = useText(TEXT);
  return (
    <p className="mt-3 text-xs leading-relaxed text-sub" data-testid="sign-in-agreement">
      {T.agreeBefore}
      <Link href="/terms" className="text-text underline underline-offset-2 hover:text-main">
        {T.agreeTerms}
      </Link>
      {T.agreeMid}
      <Link href="/privacy" className="text-text underline underline-offset-2 hover:text-main">
        {T.agreePrivacy}
      </Link>
      {T.agreeAfter}
    </p>
  );
}

function SignedOut() {
  const T = useText(TEXT);
  const online = useOnline();
  const [google, setGoogle] = useState<'idle' | 'opening' | 'failed'>('idle');
  const [showEmail, setShowEmail] = useState(false);
  const [returned, setReturned] = useState<string | null>(null);

  // Supabase puts the reason in the address when Google sign-in is cancelled or refused.
  useEffect(() => {
    const message = signInError(window.location.search, window.location.hash);
    if (message) {
      setReturned(message);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  if (!GOOGLE_SIGN_IN) {
    return (
      <div className="panel">
        <EmailForm showTitle />
        <Agreement />
      </div>
    );
  }

  const continueWithGoogle = async () => {
    setGoogle('opening');
    // On success the browser leaves for Google, so only a failure comes back here.
    if (!(await signInWithGoogle())) setGoogle('failed');
  };

  return (
    <div className="panel">
      <h2 className="text-lg font-semibold text-text">{T.googleTitle}</h2>
      <p className="mt-1 text-sm text-sub">{T.googleText}</p>
      {returned && (
        <p className="mt-3 rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-text" role="alert">
          {T.returned(returned)}
        </p>
      )}
      <button
        type="button"
        className="google-button mt-4"
        disabled={!online || google === 'opening'}
        onClick={() => void continueWithGoogle()}
        data-testid="google-sign-in"
      >
        <GoogleMark />
        <span>{google === 'opening' ? T.opening : T.google}</span>
      </button>
      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {!online && <span className="text-sub">{T.offline}</span>}
        {online && google === 'failed' && <span className="text-error">{T.googleFailed}</span>}
      </p>
      <div className="mt-2 border-t border-sub-alt pt-3">
        {showEmail ? (
          <>
            <h3 className="mb-2 text-sm font-medium text-text">{T.emailTitle}</h3>
            <EmailForm showTitle={false} />
          </>
        ) : (
          <button type="button" className="text-sm text-sub underline-offset-4 transition-colors hover:text-text hover:underline" onClick={() => setShowEmail(true)} aria-expanded={false}>
            {T.useEmail}
          </button>
        )}
      </div>
      <Agreement />
    </div>
  );
}

function DeleteAccount() {
  const T = useText(TEXT);
  const online = useOnline();
  const [state, setState] = useState<'idle' | 'confirm' | 'deleting' | 'failed'>('idle');
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (state === 'confirm') confirmRef.current?.focus();
  }, [state]);

  const run = async () => {
    setState('deleting');
    const result = await deleteAccount();
    setState(result === 'deleted' ? 'idle' : 'failed');
  };

  if (state === 'idle') {
    return (
      <button type="button" className="text-sm text-sub underline-offset-4 transition-colors hover:text-error hover:underline" onClick={() => setState('confirm')}>
        {T.deleteTitle}
      </button>
    );
  }
  return (
    <div className="rounded-xl border border-error/40 bg-error/5 p-3" role="group" aria-labelledby="delete-account-title" data-testid="delete-account">
      <p id="delete-account-title" className="font-medium text-text">
        {T.deleteTitle}
      </p>
      <p className="mt-1 text-sm text-text">{T.deleteText}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button ref={confirmRef} type="button" className="btn-danger" disabled={state === 'deleting' || !online} onClick={() => void run()}>
          {state === 'deleting' ? T.deleting : T.deleteConfirm}
        </button>
        <button type="button" className="btn-secondary" disabled={state === 'deleting'} onClick={() => setState('idle')}>
          {T.cancel}
        </button>
      </div>
      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {!online && <span className="text-sub">{T.offline}</span>}
        {online && state === 'failed' && <span className="text-error">{T.deleteFailed}</span>}
      </p>
    </div>
  );
}

function SyncPanel({ account }: { account: Account }) {
  const T = useText(TEXT);
  const online = useOnline();
  const auto = useStoredValue(autoSyncOn, true);
  const synced = useStoredValue(lastSyncedAt, null);
  const summary = useStoredValue(lastSyncSummary, null);
  const [state, setState] = useState<'idle' | 'syncing' | 'failed'>('idle');
  const [choose, setChoose] = useState(false);
  const [tests, setTests] = useState(0);

  useEffect(() => setChoose(needsChoice(account)), [account]);

  const sync = async (choice?: SyncChoice) => {
    setState('syncing');
    try {
      const outcome = await syncNow(choice);
      if (outcome.kind === 'needs-choice') {
        setTests(outcome.tests);
        setChoose(true);
      } else setChoose(false);
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  const status = !online
    ? T.syncOffline
    : state === 'syncing'
      ? T.syncing
      : state === 'failed'
        ? T.syncFailed
        : synced
          ? T.synced(timeAgo(synced, T))
          : T.notSynced;

  return (
    <section id="sync" className="panel scroll-mt-8" aria-labelledby="sync-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="sync-title" className="font-semibold text-text">
            {T.syncTitle}
          </h2>
          <p className="text-sm text-sub" aria-live="polite" data-testid="sync-state">
            {status}
            {!auto && ` · ${T.autoOff}`}
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => void sync()} disabled={state === 'syncing' || !online || choose}>
          {T.syncNow}
        </button>
      </div>

      {summary && summary.firstTime && summary.added > 0 && state !== 'failed' && (
        <p className="mt-3 rounded-lg bg-main/10 px-3 py-2 text-sm text-text" data-testid="sync-added">
          {T.added(summary.added)}
        </p>
      )}

      {choose && (
        <div className="mt-3 rounded-xl border border-main/40 bg-main/5 p-3" role="group" aria-labelledby="sync-choice-title" data-testid="sync-choice">
          <p id="sync-choice-title" className="font-medium text-text">
            {T.choiceTitle}
          </p>
          <p className="mt-1 text-sm text-text">{T.choiceText(tests || 0)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={state === 'syncing' || !online} onClick={() => void sync('merge')}>
              {T.choiceMerge}
            </button>
            <button type="button" className="btn-secondary" disabled={state === 'syncing' || !online} onClick={() => void sync('replace')}>
              {T.choiceReplace}
            </button>
          </div>
          <p className="mt-2 text-xs text-sub">{T.choiceReplaceNote}</p>
        </div>
      )}

      <div className="mt-3">
        <Switch checked={auto} onChange={setAutoSync} label={T.autoLabel} description={T.autoText} />
      </div>
      <p className="mt-3 text-sm text-sub">{T.everyDevice}</p>
    </section>
  );
}

function SignedIn({ account }: { account: Account }) {
  const T = useText(TEXT);
  return (
    <>
      <div className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar account={account} size={44} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-text">{account.name ?? account.email}</p>
              {account.name && <p className="truncate text-sm text-sub">{account.email}</p>}
            </div>
          </div>
          <button type="button" className="btn-secondary" onClick={() => void signOut()}>
            {T.signOut}
          </button>
        </div>
        <div className="mt-4 border-t border-sub-alt pt-3">
          <DeleteAccount />
        </div>
      </div>
      <SyncPanel account={account} />
    </>
  );
}

export function AccountPage() {
  const T = useText(TEXT);
  const account = useAccount();
  const available = accountsAvailable();

  return (
    <div className="page page-gutter page-narrow space-y-4">
      <PageHeader icon="shield" titleKey="page.account" subtitleKey="page.accountSub" />

      {!available ? (
        <div className="panel" data-testid="accounts-unavailable">
          <p className="text-text">{T.closed}</p>
          <p className="mt-1 text-sm text-sub">{T.closedText}</p>
        </div>
      ) : account === undefined ? (
        <div className="panel space-y-3" aria-label="Loading">
          <div className="h-5 w-1/2 animate-pulse rounded bg-sub-alt motion-reduce:animate-none" />
          <div className="h-10 animate-pulse rounded bg-sub-alt motion-reduce:animate-none" />
        </div>
      ) : account ? (
        <SignedIn account={account} />
      ) : (
        <SignedOut />
      )}

      <div className="panel">
        <h2 className="mb-2 flex items-center gap-2 font-semibold text-text">
          <Icon name="check" size={18} motion="enter" className="text-main" /> {T.whatSyncs}
        </h2>
        <ul className="grid gap-1.5 text-sm text-text sm:grid-cols-2">
          {[T.sync1, T.sync2, T.sync3, T.sync4, T.sync5, T.sync6].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-main" aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-sub">{T.privacy}</p>
      </div>
    </div>
  );
}
