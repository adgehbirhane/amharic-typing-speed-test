import { readStored, STORAGE_KEYS, writeStored, type CharStats } from '@/lib/storage';
import { allWords } from '@/lib/typing/practice';
import { shuffle, type RandomFn } from '@/lib/typing/text';

/**
 * Step-by-step fidel lessons, in the spirit of Keybr: start with a few letter
 * families and unlock the next one once you type the ones you have both
 * accurately and fast enough. Each round focuses on the newest (or weakest)
 * family, so practice goes where it helps most.
 */

/** First code point of each family, most common in everyday Amharic first. */
export const LADDER: number[] = [
  0x1270, // ተ
  0x1290, // ነ
  0x1228, // ረ
  0x1218, // መ
  0x1260, // በ
  0x1208, // ለ
  0x1230, // ሰ
  0x12e8, // የ
  0x12c8, // ወ
  0x12a0, // አ
  0x12a8, // ከ
  0x1308, // ገ
  0x12f0, // ደ
  0x1348, // ፈ
  0x1200, // ሀ
  0x1320, // ጠ
  0x12d8, // ዘ
  0x1240, // ቀ
  0x1278, // ቸ
  0x1300, // ጀ
  0x1238, // ሸ
  0x1328, // ጨ
  0x1210, // ሐ
  0x1298, // ኘ
  0x1350, // ፐ
  0x1338, // ጸ
  0x12d0, // ዐ
  0x1220, // ሠ
  0x1280, // ኀ
  0x1340, // ፀ
  0x1268, // ቨ
  0x1330, // ጰ
  0x12e0, // ዠ
];

export const START_FAMILIES = 4;
export const TARGET_CPM_OPTIONS = [40, 60, 80, 100] as const;
export type TargetCpm = (typeof TARGET_CPM_OPTIONS)[number];
/** Round accuracy needed to unlock the next family. */
export const UNLOCK_ACCURACY = 95;

/** The labialised blocks (ቈ…, ኈ…, ኰ…, ጐ…) belong to the families ቀ, ኀ, ከ, ገ. */
const LABIAL_TO_FAMILY: [number, number][] = [
  [0x1248, 0x1240],
  [0x1288, 0x1280],
  [0x12b0, 0x12a8],
  [0x1310, 0x1308],
];

/** The family (first code point of its row) a letter belongs to, or null for non-letters. */
export function familyOf(ch: string): number | null {
  const cp = ch.codePointAt(0);
  if (cp === undefined || cp < 0x1200 || cp > 0x135a) return null;
  for (const [block, family] of LABIAL_TO_FAMILY) if (cp >= block && cp < block + 8) return family;
  return cp - ((cp - 0x1200) % 8);
}

export function familyLetter(family: number): string {
  return String.fromCodePoint(family);
}

/** The seven vowel forms of a family (ሰ ሱ ሲ ሳ ሴ ስ ሶ). */
export function familyForms(family: number): string[] {
  return [0, 1, 2, 3, 4, 5, 6].map((o) => String.fromCodePoint(family + o));
}

export interface LessonState {
  unlocked: number;
  targetCpm: TargetCpm;
  rounds: number;
}

export const DEFAULT_LESSON_STATE: LessonState = { unlocked: START_FAMILIES, targetCpm: 60, rounds: 0 };

export function getLessonState(): LessonState {
  const raw = readStored<Partial<LessonState> | null>(STORAGE_KEYS.lessons, null);
  const unlocked = Math.min(LADDER.length, Math.max(START_FAMILIES, Math.floor(Number(raw?.unlocked) || START_FAMILIES)));
  const targetCpm = TARGET_CPM_OPTIONS.includes(raw?.targetCpm as TargetCpm) ? (raw!.targetCpm as TargetCpm) : 60;
  const rounds = Math.max(0, Math.floor(Number(raw?.rounds) || 0));
  return { unlocked, targetCpm, rounds };
}

export function saveLessonState(state: LessonState): void {
  writeStored(STORAGE_KEYS.lessons, state);
}

export interface FamilyStat {
  family: number;
  attempts: number;
  mistakes: number;
  /** 0–100, or null before enough letters were typed to judge. */
  accuracy: number | null;
}

const MIN_ATTEMPTS_TO_JUDGE = 20;

/** Accuracy per family, from the letters recorded in every test and lesson. */
export function familyStats(stats: CharStats): Map<number, FamilyStat> {
  const result = new Map<number, FamilyStat>();
  for (const family of LADDER) result.set(family, { family, attempts: 0, mistakes: 0, accuracy: null });
  for (const [ch, s] of Object.entries(stats)) {
    const family = familyOf(ch);
    if (family === null) continue;
    const entry = result.get(family);
    if (!entry) continue;
    entry.attempts += s.attempts;
    entry.mistakes += s.mistakes;
  }
  for (const entry of result.values()) {
    if (entry.attempts >= MIN_ATTEMPTS_TO_JUDGE) entry.accuracy = ((entry.attempts - entry.mistakes) / entry.attempts) * 100;
  }
  return result;
}

/**
 * The family to practise most: the weakest unlocked family when one is clearly
 * behind (below 85%), otherwise the newest one.
 */
export function focusFamily(state: LessonState, stats: Map<number, FamilyStat>): number {
  const unlocked = LADDER.slice(0, state.unlocked);
  const weak = unlocked
    .map((f) => stats.get(f))
    .filter((s): s is FamilyStat => !!s && s.accuracy !== null && s.accuracy < 85)
    .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100))[0];
  return weak ? weak.family : unlocked[unlocked.length - 1];
}

function pick<T>(items: readonly T[], random: RandomFn): T {
  return items[Math.floor(random() * items.length) % items.length];
}

/** One made-up practice word from the unlocked families, leaning on the focus family. */
function drillWord(unlocked: readonly number[], focus: number, random: RandomFn): string {
  const syllables = random() < 0.2 ? 1 : random() < 0.75 ? 2 : 3;
  let word = '';
  let hasFocus = false;
  for (let i = 0; i < syllables; i++) {
    const useFocus = (!hasFocus && i === syllables - 1) || random() < 0.45;
    const family = useFocus ? focus : pick(unlocked, random);
    if (family === focus) hasFocus = true;
    // Sixth form (ስ) is the most common in real words, so it comes up a little more.
    const form = random() < 0.25 ? 5 : Math.floor(random() * 7);
    word += String.fromCodePoint(family + form);
  }
  return word;
}

/** The text for one lesson round: real words where the unlocked letters allow, practice words otherwise. */
export function lessonText(state: LessonState, focus: number, count = 20, random: RandomFn = Math.random): string {
  const unlocked = LADDER.slice(0, state.unlocked);
  const allowed = new Set(unlocked);
  const real = allWords('amharic').filter((w) => [...w].every((ch) => allowed.has(familyOf(ch) ?? -1)));
  const realWithFocus = real.filter((w) => [...w].some((ch) => familyOf(ch) === focus));
  const pool = shuffle(realWithFocus.length >= 4 ? realWithFocus : real, random);
  const words: string[] = [];
  let r = 0;
  for (let i = 0; i < count; i++) {
    const useReal = pool.length > 0 && random() < Math.min(0.6, pool.length / 20);
    let next = useReal ? pool[r++ % pool.length] : drillWord(unlocked, focus, random);
    if (next === words[words.length - 1]) next = drillWord(unlocked, focus, random);
    words.push(next);
  }
  return words.join(' ');
}

export interface RoundResult {
  cpm: number;
  accuracy: number;
}

export interface RoundOutcome {
  state: LessonState;
  /** The family that was just unlocked, if any. */
  unlockedFamily: number | null;
  /** What was missing for the next unlock, if nothing was unlocked. */
  missing: { accuracy: boolean; speed: boolean } | null;
}

/** Updates the ladder after a round: the next family opens when both speed and accuracy are good enough. */
export function finishRound(state: LessonState, round: RoundResult): RoundOutcome {
  const rounds = state.rounds + 1;
  const accurate = round.accuracy >= UNLOCK_ACCURACY;
  const fast = round.cpm >= state.targetCpm;
  if (accurate && fast && state.unlocked < LADDER.length) {
    const next = { ...state, rounds, unlocked: state.unlocked + 1 };
    return { state: next, unlockedFamily: LADDER[state.unlocked], missing: null };
  }
  const done = state.unlocked >= LADDER.length;
  return { state: { ...state, rounds }, unlockedFamily: null, missing: done ? null : { accuracy: !accurate, speed: !fast } };
}
