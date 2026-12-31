import { normalizeText, shuffle } from '@/lib/typing/text';
import { readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';

export const MAX_CUSTOM_CHARS = 5000;

export interface CustomTextSetting {
  text: string;
  /** Type the words in a random order. */
  shuffle: boolean;
  /** How many times to go through the text. */
  repeat: 1 | 2 | 3;
}

export const DEFAULT_CUSTOM: CustomTextSetting = { text: '', shuffle: false, repeat: 1 };

export function getCustomText(): CustomTextSetting {
  const raw = readStored<Partial<CustomTextSetting> | null>(STORAGE_KEYS.customText, null);
  if (!raw || typeof raw !== 'object') return DEFAULT_CUSTOM;
  return {
    text: typeof raw.text === 'string' ? raw.text.slice(0, MAX_CUSTOM_CHARS) : '',
    shuffle: raw.shuffle === true,
    repeat: raw.repeat === 2 || raw.repeat === 3 ? raw.repeat : 1,
  };
}

export function saveCustomText(setting: CustomTextSetting): void {
  writeStored(STORAGE_KEYS.customText, { ...setting, text: setting.text.slice(0, MAX_CUSTOM_CHARS) });
}

/** The text to type: line breaks and tabs become single spaces, then shuffled and repeated as chosen. */
export function customPassage(setting: CustomTextSetting, random: () => number = Math.random): string {
  const clean = normalizeText(setting.text.slice(0, MAX_CUSTOM_CHARS));
  if (!clean) return '';
  const rounds = Array.from({ length: setting.repeat }, () => {
    const words = clean.split(' ');
    return (setting.shuffle ? shuffle(words, random) : words).join(' ');
  });
  return rounds.join(' ');
}
