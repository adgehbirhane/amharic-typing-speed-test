/**
 * Built-in Amharic keyboard: Latin keys become Ethiopic letters, the way common
 * Amharic input methods work (a consonant key, then a vowel key).
 *
 *   s → ስ   se → ሰ   su → ሱ   si → ሲ   sa → ሳ   sie (or sE) → ሴ   so → ሶ   swa → ሷ
 *
 * Capital letters and a few pairs give the other consonants (T → ጠ, sh → ሸ…).
 * An apostrophe separates two letters that would otherwise join (s'h → ስህ).
 */

export type VowelForm = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Consonant keys → first code point of their row (8 forms each). */
export const CONSONANTS: Record<string, number> = {
  h: 0x1200, // ሀ
  l: 0x1208, // ለ
  H: 0x1210, // ሐ
  m: 0x1218, // መ
  '^s': 0x1220, // ሠ
  r: 0x1228, // ረ
  s: 0x1230, // ሰ
  sh: 0x1238, // ሸ
  x: 0x1238, // ሸ
  q: 0x1240, // ቀ
  b: 0x1260, // በ
  v: 0x1268, // ቨ
  t: 0x1270, // ተ
  c: 0x1278, // ቸ
  ch: 0x1278, // ቸ
  '^h': 0x1280, // ኀ
  n: 0x1290, // ነ
  N: 0x1298, // ኘ
  ny: 0x1298, // ኘ
  k: 0x12a8, // ከ
  K: 0x12b8, // ኸ
  w: 0x12c8, // ወ
  '`': 0x12d0, // ዐ
  z: 0x12d8, // ዘ
  Z: 0x12e0, // ዠ
  zh: 0x12e0, // ዠ
  y: 0x12e8, // የ
  d: 0x12f0, // ደ
  j: 0x1300, // ጀ
  g: 0x1308, // ገ
  T: 0x1320, // ጠ
  C: 0x1328, // ጨ
  P: 0x1330, // ጰ
  S: 0x1338, // ጸ
  '^S': 0x1340, // ፀ
  f: 0x1348, // ፈ
  p: 0x1350, // ፐ
};

/** Rows whose labialised forms (ቋ, ኳ, ጓ, ኋ) sit in a separate block of five. */
const LABIAL_BLOCK: Record<number, number> = {
  0x1240: 0x1248, // ቀ → ቈ ቊ ቋ ቌ ቍ
  0x1280: 0x1288, // ኀ → ኈ …
  0x12a8: 0x12b0, // ከ → ኰ …
  0x1308: 0x1310, // ገ → ጐ …
};

/** Vowel keys after a consonant → vowel form. Longest keys first. */
const VOWELS: [string, VowelForm][] = [
  ['ie', 4],
  ['ee', 4],
  ['E', 4],
  ['e', 0],
  ['u', 1],
  ['i', 2],
  ['a', 3],
  ['o', 6],
];

/** Vowels on their own (no consonant before them) use the አ row. */
const GLOTTAL = 0x12a0;
const STANDALONE: [string, VowelForm][] = [
  ['ie', 4],
  ['E', 4],
  ['a', 0], // አ: by far the most common way to start a word
  ['A', 3], // ኣ
  ['u', 1],
  ['i', 2],
  ['e', 5], // እ
  ['I', 5],
  ['o', 6],
];

const PUNCTUATION: [string, string][] = [
  ['::', '።'],
  [':-', '፦'],
  [':', '፡'],
  [',', '፣'],
  [';', '፤'],
];

const CONSONANT_KEYS = Object.keys(CONSONANTS).sort((a, b) => b.length - a.length);
const KEY_CHARS = new Set([...Object.keys(CONSONANTS).join(''), ...'aeiouAEIW', ...':,;-', "'"]);

/** True for keys the built-in keyboard turns into Ethiopic (letters and Ethiopic punctuation). */
export function isKeyboardChar(ch: string): boolean {
  return ch.length === 1 && KEY_CHARS.has(ch);
}

function labial(row: number, vowel: VowelForm | 'wa' | 'we' | 'wi' | 'wie' | 'w'): string | null {
  const block = LABIAL_BLOCK[row];
  if (block !== undefined) {
    const offset = { we: 0, wi: 2, wa: 3, wie: 4, w: 5 }[vowel as 'we'];
    return offset === undefined ? null : String.fromCodePoint(block + offset);
  }
  // Other rows have one labialised form, in the 8th place (ሏ, ሟ, ሷ…).
  return vowel === 'wa' ? String.fromCodePoint(row + 7) : null;
}

function startsWithAt(text: string, at: number, key: string): boolean {
  return text.startsWith(key, at);
}

/**
 * Converts a run of Latin keys (one word) to Ethiopic. Greedy, longest key first,
 * so it gives the same result whether the word is typed in one go or key by key.
 */
export function transliterate(keys: string): string {
  let out = '';
  let i = 0;
  while (i < keys.length) {
    if (keys[i] === "'") {
      i += 1;
      continue;
    }
    const punct = PUNCTUATION.find(([k]) => startsWithAt(keys, i, k));
    if (punct) {
      out += punct[1];
      i += punct[0].length;
      continue;
    }
    const consonant = CONSONANT_KEYS.find((k) => startsWithAt(keys, i, k));
    if (consonant) {
      const row = CONSONANTS[consonant];
      i += consonant.length;
      // Labialised: consonant + w + vowel (ሷ, ቋ…), only where such a letter exists.
      if (keys[i] === 'w' || keys[i] === 'W') {
        const rest = keys.slice(i + 1);
        const vowelAfter = rest.startsWith('ie') ? 'wie' : rest.startsWith('a') ? 'wa' : rest.startsWith('e') ? 'we' : rest.startsWith('i') ? 'wi' : null;
        // ቍ, ኵ, ጕ, ኍ: the labialised sixth form, typed as q + w with no vowel.
        const wv = vowelAfter ?? (LABIAL_BLOCK[row] !== undefined ? 'w' : null);
        const letter = wv ? labial(row, wv as 'wa') : null;
        if (letter) {
          out += letter;
          i += 1 + (wv === 'wie' ? 2 : wv === 'w' ? 0 : 1);
          continue;
        }
      }
      const vowel = VOWELS.find(([k]) => startsWithAt(keys, i, k));
      if (vowel) {
        out += String.fromCodePoint(row + vowel[1]);
        i += vowel[0].length;
      } else {
        out += String.fromCodePoint(row + 5);
      }
      continue;
    }
    const alone = STANDALONE.find(([k]) => startsWithAt(keys, i, k));
    if (alone) {
      out += String.fromCodePoint(GLOTTAL + alone[1]);
      i += alone[0].length;
      continue;
    }
    out += keys[i];
    i += 1;
  }
  return out;
}

/** State of the word being typed: the Latin keys so far and the Ethiopic shown for them. */
export interface KeyboardState {
  keys: string;
  shown: string;
}

export const EMPTY_KEYBOARD: KeyboardState = { keys: '', shown: '' };

/**
 * Applies one key press to the text in the box. Returns the new text and state.
 * Keys that are not part of the keyboard (space, digits…) end the current word.
 */
export function applyKey(value: string, state: KeyboardState, key: string): { value: string; state: KeyboardState } {
  // The box no longer ends with what we showed (it was cleared or edited): start fresh.
  const current = value.endsWith(state.shown) ? state : EMPTY_KEYBOARD;
  if (!isKeyboardChar(key)) {
    return { value: value + key, state: EMPTY_KEYBOARD };
  }
  const keys = current.keys + key;
  const shown = transliterate(keys);
  return { value: value.slice(0, value.length - current.shown.length) + shown, state: { keys, shown } };
}

/** Backspace inside the current word removes one key, so "sa" goes back to "s" (ሳ → ስ). */
export function applyBackspace(value: string, state: KeyboardState): { value: string; state: KeyboardState } | null {
  if (!state.keys || !value.endsWith(state.shown)) return null;
  const keys = state.keys.slice(0, -1);
  const shown = transliterate(keys);
  return { value: value.slice(0, value.length - state.shown.length) + shown, state: keys ? { keys, shown } : EMPTY_KEYBOARD };
}

// ---------------------------------------------------------------------------
// Key guide: the keys that type a given Ethiopic character.

const VOWEL_KEYS: Record<VowelForm, string> = { 0: 'e', 1: 'u', 2: 'i', 3: 'a', 4: 'ie', 5: '', 6: 'o', 7: 'wa' };
const STANDALONE_KEYS: Record<number, string> = { 0: 'a', 1: 'u', 2: 'i', 3: 'A', 4: 'ie', 5: 'e', 6: 'o' };

/** Preferred key for each row (single keys before pairs). */
const ROW_KEY = new Map<number, string>();
for (const [key, row] of Object.entries(CONSONANTS)) {
  const existing = ROW_KEY.get(row);
  if (!existing || (key.length === 1 && existing.length > 1) || (existing === 'x' && key === 'sh')) ROW_KEY.set(row, key);
}
ROW_KEY.set(0x1238, 'sh');

/** The keys to press for one Ethiopic character, e.g. "ሳ" → "sa". Null if it has none. */
export function keysFor(ch: string): string | null {
  const cp = ch.codePointAt(0);
  if (cp === undefined) return null;
  const punct = PUNCTUATION.find(([, p]) => p === ch);
  if (punct) return punct[0];
  if (cp >= GLOTTAL && cp < GLOTTAL + 8) return STANDALONE_KEYS[cp - GLOTTAL] ?? null;
  for (const [row, block] of Object.entries(LABIAL_BLOCK)) {
    const offset = cp - block;
    if (offset >= 0 && offset < 6) {
      const key = ROW_KEY.get(Number(row));
      const suffix = ({ 0: 'we', 2: 'wi', 3: 'wa', 4: 'wie', 5: 'w' } as Record<number, string>)[offset];
      return key && suffix ? key + suffix : null;
    }
  }
  const row = cp - ((cp - 0x1200) % 8);
  const key = ROW_KEY.get(row);
  if (!key) return null;
  const form = ((cp - 0x1200) % 8) as VowelForm;
  // In rows with their own labialised block, the 8th place is a rare letter (ቇ) with no key.
  if (form === 7 && LABIAL_BLOCK[row] !== undefined) return null;
  // A vowel key right after a sixth-form letter would join it, so the guide is per letter.
  return key + VOWEL_KEYS[form];
}

/** The consonant rows in the order the guide shows them. */
export const GUIDE_ROWS: { key: string; row: number }[] = [
  'h', 'l', 'H', 'm', '^s', 'r', 's', 'sh', 'q', 'b', 'v', 't', 'c', '^h', 'n', 'N', 'k', 'K', 'w', '`', 'z', 'Z', 'y', 'd', 'j', 'g', 'T', 'C', 'P', 'S', '^S', 'f', 'p',
].map((key) => ({ key, row: CONSONANTS[key] }));
