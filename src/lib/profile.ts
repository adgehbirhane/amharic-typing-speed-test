import { readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';

/** The name shown to other people on the shared leaderboard and in live races. */
export interface Profile {
  /** A random id for this device, used to tell racers apart. Not linked to anything else. */
  id: string;
  name: string;
}

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getProfile(): Profile {
  const stored = readStored<Partial<Profile>>(STORAGE_KEYS.profile, {});
  if (stored && typeof stored.id === 'string' && stored.id) {
    return { id: stored.id, name: typeof stored.name === 'string' ? stored.name : '' };
  }
  const profile = { id: randomId(), name: '' };
  writeStored(STORAGE_KEYS.profile, profile);
  return profile;
}

export function saveProfileName(name: string): Profile {
  const profile = { ...getProfile(), name };
  writeStored(STORAGE_KEYS.profile, profile);
  return profile;
}
