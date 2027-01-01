import { readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';

export const KEY_SOUNDS = ['off', 'click', 'typewriter', 'soft'] as const;
export const CARET_STYLES = ['line', 'block', 'underline', 'off'] as const;
export const TEXT_SIZES = ['small', 'medium', 'large', 'xlarge'] as const;
export const STOP_ON_ERROR = ['off', 'letter', 'word'] as const;
export type StopOnError = (typeof STOP_ON_ERROR)[number];
export const LOCALE_OPTIONS = ['am', 'en'] as const;
export type InterfaceLocale = (typeof LOCALE_OPTIONS)[number];
export const TYPING_FONTS = ['abyssinica', 'noto', 'noto-serif', 'menbere'] as const;
export const LATIN_FONTS = ['match', 'jetbrains', 'roboto-mono', 'plex-mono', 'system'] as const;

export type KeySound = (typeof KEY_SOUNDS)[number];
export type CaretStyle = (typeof CARET_STYLES)[number];
export type TextSize = (typeof TEXT_SIZES)[number];
export type TypingFont = (typeof TYPING_FONTS)[number];
export type LatinFont = (typeof LATIN_FONTS)[number];

/** How the person likes the app to behave and look. Kept on this device only. */
export interface Options {
  /** Latin keys type Amharic letters (for people with no Amharic input method). */
  builtInKeyboard: boolean;
  /** Show the keys for the next letter under the passage. */
  keyHints: boolean;
  /** Sound for each key press. */
  keySound: KeySound;
  /** A low sound on a wrong letter. */
  errorSound: boolean;
  /** 0 to 100. */
  volume: number;
  caretStyle: CaretStyle;
  /** The caret glides between letters instead of jumping. */
  smoothCaret: boolean;
  textSize: TextSize;
  typingFont: TypingFont;
  /** Font for English and other Latin text in the passage; "match" uses the Amharic font's own Latin letters. */
  latinFont: LatinFont;
  /** Language of the menus and buttons. */
  locale: InterfaceLocale;
  /** Hold the typist at a wrong letter, or at the end of a word with a mistake, until it is fixed. */
  stopOnError: StopOnError;
  /** Backspace does nothing: every letter typed stays. */
  noBackspace: boolean;
  /** Mistakes are not shown while typing, only in the result. */
  blindMode: boolean;
  /** Show the speed while typing. */
  liveSpeed: boolean;
  /** Send ranked results to the shared leaderboards and show this person there. */
  leaderboardVisible: boolean;
  /** When signed in with Google, show the profile photo next to the name on leaderboards. */
  leaderboardPhoto: boolean;
}

export const DEFAULT_OPTIONS: Options = {
  builtInKeyboard: true,
  keyHints: true,
  keySound: 'off',
  errorSound: true,
  volume: 50,
  caretStyle: 'line',
  smoothCaret: true,
  textSize: 'medium',
  typingFont: 'abyssinica',
  latinFont: 'match',
  locale: 'am',
  stopOnError: 'off',
  noBackspace: false,
  blindMode: false,
  liveSpeed: true,
  leaderboardVisible: true,
  leaderboardPhoto: true,
};

const CHOICES: Partial<Record<keyof Options, readonly string[]>> = {
  keySound: KEY_SOUNDS,
  caretStyle: CARET_STYLES,
  textSize: TEXT_SIZES,
  typingFont: TYPING_FONTS,
  latinFont: LATIN_FONTS,
  locale: LOCALE_OPTIONS,
  stopOnError: STOP_ON_ERROR,
};

export function getOptions(): Options {
  const raw = readStored<Partial<Record<keyof Options, unknown>> | null>(STORAGE_KEYS.options, null);
  const options: Options = { ...DEFAULT_OPTIONS };
  if (raw && typeof raw === 'object') {
    for (const key of Object.keys(DEFAULT_OPTIONS) as (keyof Options)[]) {
      const value = raw[key];
      if (typeof value !== typeof DEFAULT_OPTIONS[key]) continue;
      const allowed = CHOICES[key];
      if (allowed && !allowed.includes(value as string)) continue;
      if (key === 'volume') {
        if (!Number.isFinite(value as number)) continue;
        options.volume = Math.min(100, Math.max(0, Math.round(value as number)));
        continue;
      }
      (options[key] as unknown) = value;
    }
  }
  return options;
}

export function setOptions(patch: Partial<Options>): Options {
  const next = { ...getOptions(), ...patch };
  writeStored(STORAGE_KEYS.options, next);
  return next;
}

/** Look settings as attributes on <html>, so the CSS can follow them. */
export function lookAttributes(options: Options): Record<string, string> {
  return {
    'data-caret': options.caretStyle,
    'data-smooth-caret': options.smoothCaret ? 'on' : 'off',
    'data-text-size': options.textSize,
    'data-typing-font': options.typingFont,
    'data-latin-font': options.latinFont,
    lang: options.locale,
    'data-blind': String(options.blindMode),
    'data-live-speed': options.liveSpeed ? 'on' : 'off',
  };
}

/**
 * Runs before the page paints (see layout.tsx), so the chosen caret, size and
 * font apply at once with no jump.
 */
export const lookInitScript = `(function(){try{var o=JSON.parse(localStorage.getItem('${STORAGE_KEYS.options}')||'{}')||{};var d=document.documentElement;var pick=function(v,a,f){return a.indexOf(v)>=0?v:f};d.setAttribute('data-caret',pick(o.caretStyle,${JSON.stringify(CARET_STYLES)},'line'));d.setAttribute('data-smooth-caret',o.smoothCaret===false?'off':'on');d.setAttribute('data-text-size',pick(o.textSize,${JSON.stringify(TEXT_SIZES)},'medium'));d.setAttribute('data-typing-font',pick(o.typingFont,${JSON.stringify(TYPING_FONTS)},'abyssinica'));d.setAttribute('data-latin-font',pick(o.latinFont,${JSON.stringify(LATIN_FONTS)},'match'));d.setAttribute('lang',pick(o.locale,${JSON.stringify(LOCALE_OPTIONS)},'am'));d.setAttribute('data-blind',String(o.blindMode===true));d.setAttribute('data-live-speed',o.liveSpeed===false?'off':'on');}catch(e){}})();`;
