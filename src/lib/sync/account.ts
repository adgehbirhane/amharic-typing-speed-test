import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { getSupabase, supabaseConfigured } from '@/lib/supabase/config';
import { applySnapshot, localSnapshot } from './local';
import { mergeSnapshots, parseSnapshot } from './merge';
import { getProfile } from '@/lib/profile';

export interface Account {
  email: string;
}

/** Google sign-in shows only once it is set up in Supabase (see SUPABASE_SETUP.md). */
export const GOOGLE_SIGN_IN = process.env.NEXT_PUBLIC_AUTH_GOOGLE === 'true';

export function accountsAvailable(): boolean {
  return supabaseConfigured();
}

/** A real account: signed in with an email address, not the anonymous one used for leaderboards. */
export function accountFrom(session: Session | null): Account | null {
  const user = session?.user;
  if (!user || user.is_anonymous || !user.email) return null;
  return { email: user.email };
}

function redirectTo(): string {
  return `${window.location.origin}/account`;
}

export type LinkResult = 'sent' | 'invalid' | 'failed' | 'unavailable';

/**
 * Emails a sign-in link. Someone already playing anonymously keeps the same id, so their
 * leaderboard results stay theirs; an address that already has an account signs in to it.
 */
export async function sendSignInLink(email: string): Promise<LinkResult> {
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return 'invalid';
  const db = await getSupabase();
  if (!db) return 'unavailable';
  const { data } = await db.auth.getSession();
  if (data.session?.user.is_anonymous) {
    const upgrade = await db.auth.updateUser({ email: address }, { emailRedirectTo: redirectTo() });
    if (!upgrade.error) return 'sent';
  }
  const { error } = await db.auth.signInWithOtp({ email: address, options: { emailRedirectTo: redirectTo(), shouldCreateUser: true } });
  return error ? 'failed' : 'sent';
}

export async function signInWithGoogle(): Promise<boolean> {
  const db = await getSupabase();
  if (!db) return false;
  const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } });
  return !error;
}

export async function signOut(): Promise<void> {
  const db = await getSupabase();
  await db?.auth.signOut();
}

/** Calls back with the account now and whenever someone signs in or out. */
export async function watchAccount(callback: (account: Account | null) => void): Promise<() => void> {
  const db = await getSupabase();
  if (!db) {
    callback(null);
    return () => {};
  }
  const { data } = await db.auth.getSession();
  callback(accountFrom(data.session));
  const sub = db.auth.onAuthStateChange((_event, session) => callback(accountFrom(session)));
  return () => sub.data.subscription.unsubscribe();
}

let running: Promise<boolean> | null = null;

async function syncWith(db: SupabaseClient): Promise<boolean> {
  const { data: auth } = await db.auth.getSession();
  const user = auth.session?.user;
  if (!user || user.is_anonymous) return false;
  const { data: row, error } = await db.from('user_progress').select('data').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  const merged = mergeSnapshots(localSnapshot(), parseSnapshot(row?.data), getProfile().id);
  applySnapshot(merged);
  const { error: saveError } = await db.from('user_progress').upsert({ user_id: user.id, data: merged, updated_at: new Date().toISOString() });
  if (saveError) throw saveError;
  return true;
}

/**
 * Brings this device and the account together: the account's progress is merged into
 * this device and the result is saved back. Safe to call often; calls never overlap.
 */
export async function syncNow(): Promise<boolean> {
  if (running) return running;
  running = (async () => {
    const db = await getSupabase();
    if (!db) return false;
    return syncWith(db);
  })().finally(() => {
    running = null;
  });
  return running;
}

export function lastSyncedAt(): number | null {
  const n = Number(typeof window === 'undefined' ? NaN : window.localStorage.getItem('amharic-typing-sync-at'));
  return Number.isFinite(n) && n > 0 ? n : null;
}
