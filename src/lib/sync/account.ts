import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { getSupabase, supabaseConfigured } from '@/lib/supabase/config';
import { applySnapshot, localSnapshot } from './local';
import { mergeSnapshots, parseSnapshot } from './merge';
import { getProfile } from '@/lib/profile';

export interface Account {
  email: string;
  /** The name from Google, when signed in with Google. */
  name?: string;
  /** The profile photo from Google, when there is one. */
  avatar?: string;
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
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  const name = text(meta.full_name) ?? text(meta.name);
  const photo = text(meta.avatar_url) ?? text(meta.picture);
  // Only an https photo from the sign-in provider is shown.
  const avatar = photo && /^https:\/\//.test(photo) ? photo : undefined;
  return { email: user.email, ...(name ? { name } : {}), ...(avatar ? { avatar } : {}) };
}

/**
 * Where a sign-in link or Google sends people back to: always this site's own address, so a
 * preview or the live site never sends people to another one. Supabase uses it only when it is
 * on the project's list of redirect URLs; otherwise it falls back to the project's Site URL.
 */
export function redirectTo(origin: string = window.location.origin): string {
  return `${origin}/account`;
}

/** The message Supabase adds to the address when a sign-in fails or is cancelled, if any. */
export function signInError(search: string, hash: string): string | null {
  for (const part of [search.replace(/^\?/, ''), hash.replace(/^#/, '')]) {
    const params = new URLSearchParams(part);
    const message = params.get('error_description') ?? params.get('error');
    if (message) return message.replace(/\+/g, ' ');
  }
  return null;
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
  const { error } = await db.auth.signInWithOAuth({
    provider: 'google',
    // Always offer the account chooser, so someone with more than one Google account picks one.
    options: { redirectTo: redirectTo(), queryParams: { prompt: 'select_account' } },
  });
  return !error;
}

export type DeleteResult = 'deleted' | 'failed' | 'unavailable';

/**
 * Deletes the signed-in account and everything the server keeps for it, then signs out.
 * What is saved in this browser stays, as it does after signing out.
 */
export async function deleteAccount(): Promise<DeleteResult> {
  const db = await getSupabase();
  if (!db) return 'unavailable';
  const { error } = await db.rpc('delete_my_account');
  if (error) return 'failed';
  await db.auth.signOut({ scope: 'local' });
  return 'deleted';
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
