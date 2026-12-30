import { readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';

/** How the person likes the app to behave. Kept on this device only. */
export interface Options {
  /** Latin keys type Amharic letters (for people with no Amharic input method). */
  builtInKeyboard: boolean;
  /** Show the keys for the next letter under the passage. */
  keyHints: boolean;
}

export const DEFAULT_OPTIONS: Options = {
  builtInKeyboard: true,
  keyHints: true,
};

export function getOptions(): Options {
  const raw = readStored<Partial<Options> | null>(STORAGE_KEYS.options, null);
  const options: Options = { ...DEFAULT_OPTIONS };
  if (raw && typeof raw === 'object') {
    for (const key of Object.keys(DEFAULT_OPTIONS) as (keyof Options)[]) {
      if (typeof raw[key] === typeof DEFAULT_OPTIONS[key]) (options[key] as unknown) = raw[key];
    }
  }
  return options;
}

export function setOptions(patch: Partial<Options>): Options {
  const next = { ...getOptions(), ...patch };
  writeStored(STORAGE_KEYS.options, next);
  return next;
}
