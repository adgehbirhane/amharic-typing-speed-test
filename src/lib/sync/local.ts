import type { DailyResult } from '@/lib/daily';
import { getProfile } from '@/lib/profile';
import {
  getActivity,
  getGameBests,
  getHistory,
  readStored,
  STORAGE_KEYS,
  withoutPrefStamp,
  writeStored,
  type CharStats,
} from '@/lib/storage';
import type { Language } from '@/lib/typing/types';
import { addAdditive, EMPTY_ADDITIVE, othersTotal, parseSnapshot, subtractAdditive, type Additive, type Prefs, type Snapshot } from './merge';

/** The heritage journey's saved places, checked the same way as data from the account. */
function parseLocalPlaces(): Snapshot['heritage'] {
  return parseSnapshot({ version: 1, heritage: readStored<unknown>(STORAGE_KEYS.heritage, {}) }).heritage;
}

function localAdditive(): Additive {
  const charStats = readStored<Partial<Record<Language, CharStats>>>(STORAGE_KEYS.charStats, {});
  return { activity: getActivity(), charStats };
}

function prefsAt(): number {
  const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(STORAGE_KEYS.syncPrefsAt);
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

/** This device's data as a snapshot. Its own counts are what it holds minus what came from other devices. */
export function localSnapshot(): Snapshot {
  const me = getProfile().id;
  const others = readStored<Additive>(STORAGE_KEYS.syncOthers, EMPTY_ADDITIVE);
  const prefs: Prefs = {
    settings: readStored(STORAGE_KEYS.settings, undefined),
    options: readStored(STORAGE_KEYS.options, undefined),
    goal: readStored<number | undefined>(STORAGE_KEYS.goal, undefined),
    onboarding: readStored(STORAGE_KEYS.onboarding, undefined),
    profileName: getProfile().name || undefined,
    gameSettings: readStored(STORAGE_KEYS.gameSettings, undefined),
  };
  for (const k of Object.keys(prefs) as (keyof Prefs)[]) if (prefs[k] === undefined) delete prefs[k];
  return {
    version: 1,
    devices: { [me]: subtractAdditive(localAdditive(), others) },
    history: getHistory(),
    gameBests: getGameBests(),
    daily: readStored<Record<string, DailyResult>>(STORAGE_KEYS.daily, {}),
    lessons: readStored(STORAGE_KEYS.lessons, null),
    achievementsSeen: readStored(STORAGE_KEYS.achievementsSeen, null),
    heritage: parseLocalPlaces(),
    heritageRounds: parseSnapshot({ version: 1, heritageRounds: readStored<unknown>(STORAGE_KEYS.heritageRounds, {}) }).heritageRounds,
    gameLevels: parseSnapshot({ version: 1, gameLevels: readStored<unknown>(STORAGE_KEYS.gameLevels, {}) }).gameLevels,
    prefs,
    prefsAt: prefsAt(),
  };
}

let applying = false;

/** True while sync itself is writing, so those writes do not set off another sync. */
export function isApplyingSync(): boolean {
  return applying;
}

/** Writes a merged snapshot back to this device. */
export function applySnapshot(merged: Snapshot): void {
  applying = true;
  try {
    writeAll(merged);
  } finally {
    applying = false;
  }
}

function writeAll(merged: Snapshot): void {
  const me = getProfile().id;
  const own = merged.devices[me] ?? EMPTY_ADDITIVE;
  const others = othersTotal(merged.devices, me);
  const total = addAdditive(own, others);
  withoutPrefStamp(() => {
    writeStored(STORAGE_KEYS.syncOthers, others);
    writeStored(STORAGE_KEYS.activity, total.activity);
    writeStored(STORAGE_KEYS.charStats, total.charStats);
    writeStored(STORAGE_KEYS.history, merged.history);
    writeStored(STORAGE_KEYS.gameBests, merged.gameBests);
    writeStored(STORAGE_KEYS.daily, merged.daily);
    if (merged.lessons) writeStored(STORAGE_KEYS.lessons, merged.lessons);
    if (merged.achievementsSeen) writeStored(STORAGE_KEYS.achievementsSeen, merged.achievementsSeen);
    writeStored(STORAGE_KEYS.heritage, merged.heritage);
    writeStored(STORAGE_KEYS.heritageRounds, merged.heritageRounds);
    writeStored(STORAGE_KEYS.gameLevels, merged.gameLevels);
    const p = merged.prefs;
    if (p.settings !== undefined) writeStored(STORAGE_KEYS.settings, p.settings);
    if (p.options !== undefined) writeStored(STORAGE_KEYS.options, p.options);
    if (p.goal !== undefined) writeStored(STORAGE_KEYS.goal, p.goal);
    if (p.onboarding !== undefined) writeStored(STORAGE_KEYS.onboarding, p.onboarding);
    if (p.profileName) writeStored(STORAGE_KEYS.profile, { ...getProfile(), name: p.profileName });
    if (p.gameSettings !== undefined) writeStored(STORAGE_KEYS.gameSettings, p.gameSettings);
  });
  window.localStorage.setItem(STORAGE_KEYS.syncPrefsAt, String(merged.prefsAt));
  window.localStorage.setItem(STORAGE_KEYS.syncAt, String(Date.now()));
}
