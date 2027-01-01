import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { getSupabase, supabaseConfigured } from '@/lib/supabase/config';
import { applySnapshot, localSnapshot } from './local';
import { mergeSnapshots, parseSnapshot, type Snapshot } from './merge';
import { clearAllData, readStored, STORAGE_KEYS, withoutPrefStamp, writeStored } from '@/lib/storage';
import { getProfile } from '@/lib/profile';

export interface Account {
  /** The account's id in Supabase. */
  id: string;
  email: string;
  /** The name from Google, when signed in with Google. */
  name?: string;
  /** The profile photo from Google, when there is one. */
  avatar?: string;
  /** How the person signs in: 'google' or 'email'. */
  provider?: 'google' | 'email';
  /** When the account was made (ISO time). */
  createdAt?: string;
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
  const providers = (user.app_metadata?.providers as unknown[] | undefined) ?? [user.app_metadata?.provider];
  const provider = providers.includes('google') ? 'google' : 'email';
  return {
    id: user.id,
    email: user.email,
    ...(name ? { name } : {}),
    ...(avatar ? { avatar } : {}),
    provider,
    ...(user.created_at ? { createdAt: user.created_at } : {}),
  };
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

/** Signs out on every device and browser where this account is signed in. */
export async function signOutEverywhere(): Promise<boolean> {
  const db = await getSupabase();
  if (!db) return false;
  const { error } = await db.auth.signOut({ scope: 'global' });
  if (error) {
    // The server could not be reached: at least sign out here.
    await db.auth.signOut({ scope: 'local' }).catch(() => {});
    return false;
  }
  return true;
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

export type SyncChoice = 'merge' | 'replace';

export type SyncOutcome =
  /** Brought together; `added` counts the tests from this device that were new to the account. */
  | { kind: 'synced'; added: number; firstTime: boolean }
  /** This device holds progress last synced with another account: the person decides. */
  | { kind: 'needs-choice'; tests: number }
  | { kind: 'signed-out' };

export interface SyncSummary {
  at: number;
  added: number;
  firstTime: boolean;
}

/** Whether this device syncs by itself. On unless the person turned it off here. */
export function autoSyncOn(): boolean {
  return readStored<boolean>(STORAGE_KEYS.syncAuto, true) !== false;
}

export function setAutoSync(on: boolean): void {
  writeStored(STORAGE_KEYS.syncAuto, on);
}

export function lastSyncSummary(): SyncSummary | null {
  const s = readStored<Partial<SyncSummary> | null>(STORAGE_KEYS.syncSummary, null);
  return s && typeof s.at === 'number' ? { at: s.at, added: Number(s.added) || 0, firstTime: s.firstTime === true } : null;
}

/** Whether a snapshot holds any progress worth keeping (settings alone do not count). */
export function hasProgress(s: Snapshot): boolean {
  return (
    s.history.length > 0 ||
    Object.keys(s.gameBests).length > 0 ||
    Object.keys(s.daily).length > 0 ||
    Object.keys(s.heritage).length > 0 ||
    Object.keys(s.heritageRounds).length > 0 ||
    Object.keys(s.gameLevels).length > 0 ||
    Object.values(s.devices).some((d) => Object.keys(d.activity).length > 0)
  );
}

/**
 * True when this device holds progress that was last synced with a different account, so
 * the person should choose what happens to it before anything is synced.
 */
export function needsChoice(account: Account): boolean {
  const lastUser = readStored<string | null>(STORAGE_KEYS.syncUser, null);
  return Boolean(lastUser && lastUser !== account.id && hasProgress(localSnapshot()));
}

let running: Promise<SyncOutcome> | null = null;

async function syncWith(db: SupabaseClient, choice?: SyncChoice): Promise<SyncOutcome> {
  const { data: auth } = await db.auth.getSession();
  const user = auth.session?.user;
  if (!user || user.is_anonymous) return { kind: 'signed-out' };
  const lastUser = readStored<string | null>(STORAGE_KEYS.syncUser, null);
  let local = localSnapshot();
  // Progress that another account left on this device is never mixed in without asking.
  if (lastUser && lastUser !== user.id && hasProgress(local) && !choice) {
    return { kind: 'needs-choice', tests: local.history.length };
  }
  if (choice === 'replace') {
    clearAllData();
    local = localSnapshot();
  }
  const { data: row, error } = await db.from('user_progress').select('data').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  const remote = parseSnapshot(row?.data);
  const merged = mergeSnapshots(local, remote, getProfile().id);
  const known = new Set(remote.history.map((h) => h.id));
  const added = local.history.filter((h) => !known.has(h.id)).length;
  const { error: saveError } = await db.from('user_progress').upsert({ user_id: user.id, data: merged, updated_at: new Date().toISOString() });
  if (saveError) throw saveError;
  // Written here only after the account has the same, so a failed save never leaves the two apart.
  applySnapshot(merged);
  const firstTime = lastUser !== user.id;
  withoutPrefStamp(() => {
    writeStored(STORAGE_KEYS.syncUser, user.id);
    writeStored(STORAGE_KEYS.syncSummary, { at: Date.now(), added, firstTime });
  });
  return { kind: 'synced', added, firstTime };
}

/**
 * Brings this device and the account together: the account's progress is merged into
 * this device and the result is saved back. Safe to call often; calls never overlap.
 * Pass a choice when the device holds another account's progress: merge it in, or
 * replace this device's progress with the account's.
 */
export async function syncNow(choice?: SyncChoice): Promise<SyncOutcome> {
  if (running && !choice) return running;
  running = (async () => {
    const db = await getSupabase();
    if (!db) return { kind: 'signed-out' } as const;
    return syncWith(db, choice);
  })().finally(() => {
    running = null;
  });
  return running;
}

export function lastSyncedAt(): number | null {
  const n = Number(typeof window === 'undefined' ? NaN : window.localStorage.getItem('amharic-typing-sync-at'));
  return Number.isFinite(n) && n > 0 ? n : null;
}
