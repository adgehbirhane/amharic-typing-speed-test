import type { Difficulty, Language } from '@/lib/typing/types';
import { readStored, writeStored, STORAGE_KEYS } from '@/lib/storage';

export type HeritageSiteId = 'aksum' | 'simien' | 'gondar' | 'tana' | 'lalibela' | 'harar' | 'tiya' | 'konso';

export interface HeritageSite {
  id: HeritageSiteId;
  name: { am: string; en: string };
  /** Where it is and what kind of place, in a few words. */
  place: { am: string; en: string };
  /** Year it joined the UNESCO World Heritage List (Lake Tana: Biosphere Reserve). */
  listed: number;
  /** Three short facts, easiest first. Easy uses one, medium two, hard all three. */
  facts: { am: [string, string, string]; en: [string, string, string] };
  source: string;
}

/**
 * The journey, north to south. Every fact is checked against the UNESCO page in `source`
 * (Lake Tana's tankwa boats also against press reports of fishers on the lake).
 */
export const HERITAGE_SITES: HeritageSite[] = [
  {
    id: 'aksum',
    name: { am: 'አክሱም', en: 'Aksum' },
    place: { am: 'ትግራይ · የጥንት ሐውልቶች', en: 'Tigray · ancient stelae' },
    listed: 1980,
    facts: {
      am: [
        'አክሱም ከ1ኛው እስከ 8ኛው ክፍለ ዘመን የታላቅ መንግሥት ማዕከል ነበረች።',
        'ከቆሙት ሐውልቶች ትልቁ ከ23 ሜትር በላይ ይረዝማል፤ ዘጠኝ ፎቅ ያለው ሕንፃ መስሎ ተቀርጿል።',
        'ንጉሥ ኢዛና በግሪክ፣ በሳባ እና በግዕዝ ቋንቋዎች ጽሑፎችን አስቀርጿል።',
      ],
      en: [
        'Aksum was the heart of a great kingdom from the 1st to the 8th century.',
        'Its largest standing stela rises over 23 metres and is carved like a building of nine storeys.',
        "King Ezana left inscriptions there in Greek, Sabaean and Ge'ez.",
      ],
    },
    source: 'https://whc.unesco.org/en/list/15/',
  },
  {
    id: 'simien',
    name: { am: 'ሰሜን ተራሮች', en: 'Simien Mountains' },
    place: { am: 'ሰሜን ጎንደር · ብሔራዊ ፓርክ', en: 'North Gondar · national park' },
    listed: 1978,
    facts: {
      am: [
        'የሰሜን ተራሮች የኢትዮጵያ ከፍተኛ ቦታ የሆነውን ራስ ዳሽንን ይዘዋል።',
        'እዚያ ያሉት ገደሎች እስከ 1500 ሜትር ድረስ ቁልቁል ይወርዳሉ።',
        'ዋልያ በዓለም ላይ የሚገኘው እዚህ ብቻ ነው፤ ጭላዳ ዝንጀሮ እና ቀይ ቀበሮም አብረው ይኖራሉ።',
      ],
      en: [
        'The Simien Mountains hold Ras Dashen, the highest point in Ethiopia.',
        'Sheer cliffs there drop as far as 1,500 metres.',
        'The walia ibex lives here and nowhere else, alongside the gelada and the Ethiopian wolf.',
      ],
    },
    source: 'https://whc.unesco.org/en/list/9/',
  },
  {
    id: 'gondar',
    name: { am: 'ፋሲል ግቢ', en: 'Fasil Ghebbi' },
    place: { am: 'ጎንደር · ቤተ መንግሥት', en: 'Gondar · royal enclosure' },
    listed: 1979,
    facts: {
      am: [
        'ዐፄ ፋሲለደስ እ.ኤ.አ. በ1636 ጎንደርን ቋሚ ዋና ከተማ አደረጉ።',
        'የፋሲል ግቢ 12 በሮች ባሉት 900 ሜትር ርዝመት ያለው ቅጥር ተከቧል።',
        'ቤተ መንግሥቶቹ የሀገር ውስጥ ጥበብን ከሕንድ፣ ከዐረብ እና ከባሮክ ተጽዕኖዎች ጋር ያዋህዳሉ።',
      ],
      en: [
        'Emperor Fasilides made Gondar his permanent capital in 1636.',
        'The royal enclosure of Fasil Ghebbi is ringed by a 900-metre wall with twelve gates.',
        'Its castles blend local building with Indian, Arab and Baroque influences.',
      ],
    },
    source: 'https://whc.unesco.org/en/list/19/',
  },
  {
    id: 'tana',
    name: { am: 'ጣና ሐይቅ', en: 'Lake Tana' },
    place: { am: 'ባሕር ዳር · የዓባይ መነሻ', en: 'Bahir Dar · source of the Blue Nile' },
    listed: 2015,
    facts: {
      am: [
        'ጣና የኢትዮጵያ ትልቁ ሐይቅ እና የዓባይ ወንዝ መነሻ ነው።',
        'ከሠላሳ በላይ ደሴቶች አሉት፤ በብዙዎቹም ላይ ጥንታዊ ገዳማት ይገኛሉ።',
        'ዓሣ አጥማጆች ዛሬም ከደንገል በተሠራ ታንኳ ሐይቁን ያቋርጣሉ።',
      ],
      en: [
        'Lake Tana is the largest lake in Ethiopia and the source of the Blue Nile.',
        'More than thirty islands rise from its water, and many of them hold old monasteries.',
        'Fishers still cross the lake in tankwa boats made from papyrus.',
      ],
    },
    source: 'https://whc.unesco.org/en/tentativelists/6580/',
  },
  {
    id: 'lalibela',
    name: { am: 'ላሊበላ', en: 'Lalibela' },
    place: { am: 'ሰሜን ወሎ · ከዓለት የተፈለፈሉ አብያተ ክርስቲያናት', en: 'North Wollo · rock-hewn churches' },
    listed: 1978,
    facts: {
      am: [
        'በላሊበላ 11 የመካከለኛው ዘመን አብያተ ክርስቲያናት ከአንድ ወጥ ዓለት ተፈልፍለዋል።',
        'ንጉሥ ላሊበላ በ12ኛው እና በ13ኛው ክፍለ ዘመን እንደ አዲሲቱ ኢየሩሳሌም አሠራቸው።',
        'ቤተ ጊዮርጊስ የመስቀል ቅርጽ አለው፤ ቤተ መድኃኔ ዓለም ደግሞ ከሁሉም ትልቁ እንደሆነ ይታመናል።',
      ],
      en: [
        'In Lalibela, eleven medieval churches were cut out of the living rock.',
        'King Lalibela built them in the 12th and 13th centuries as a New Jerusalem.',
        'Bete Giyorgis is shaped like a cross, and Bete Medhane Alem is thought to be the largest of all.',
      ],
    },
    source: 'https://whc.unesco.org/en/list/18/',
  },
  {
    id: 'harar',
    name: { am: 'ሐረር ጀጎል', en: 'Harar Jugol' },
    place: { am: 'ሐረር · በቅጥር የተከበበች ከተማ', en: 'Harar · fortified historic town' },
    listed: 2006,
    facts: {
      am: [
        'ሐረር ጀጎል በምሥራቅ ኢትዮጵያ የምትገኝ በቅጥር የተከበበች ጥንታዊ ከተማ ናት።',
        'በውስጧ 82 መስጊዶች እና 102 የቅዱሳን መቃብሮች አሉ፤ ቅጥሯም አምስት ታሪካዊ በሮች አሉት።',
        'ብዙዎች አራተኛዋ የእስልምና ቅድስት ከተማ አድርገው ያዩዋታል።',
      ],
      en: [
        'Harar Jugol is an old walled town in eastern Ethiopia.',
        'Inside are 82 mosques and 102 shrines, and its wall has five historic gates.',
        'Many regard it as the fourth holy city of Islam.',
      ],
    },
    source: 'https://whc.unesco.org/en/list/1189/',
  },
  {
    id: 'tiya',
    name: { am: 'ጥያ', en: 'Tiya' },
    place: { am: 'ጉራጌ ዞን · የተቀረጹ ሐውልቶች', en: 'Gurage zone · carved stelae' },
    listed: 1980,
    facts: {
      am: [
        'ከአዲስ አበባ በስተደቡብ የምትገኘው ጥያ የጥንት የድንጋይ ሐውልቶች ቦታ ናት።',
        'ካሏት 36 ቅርሶች ውስጥ 32ቱ ሰይፍና ሌሎች ምልክቶች የተቀረጹባቸው ሐውልቶች ናቸው።',
        'በሶዶ አካባቢ እስካሁን ከተገኙት 160 ያህል የአርኪዮሎጂ ቦታዎች አንዷ ናት።',
      ],
      en: [
        'Tiya, south of Addis Ababa, is a field of ancient standing stones.',
        'Of its 36 monuments, 32 are stelae carved with swords and other symbols.',
        'It is one of about 160 archaeological sites found so far in the Soddo region.',
      ],
    },
    source: 'https://whc.unesco.org/en/list/12/',
  },
  {
    id: 'konso',
    name: { am: 'ኮንሶ', en: 'Konso' },
    place: { am: 'ደቡብ ኢትዮጵያ · የእርከን መልክዓ ምድር', en: 'Southern Ethiopia · terraced landscape' },
    listed: 2011,
    facts: {
      am: [
        'የኮንሶ ሕዝብ ለ21 ትውልዶች ደረቅ ኮረብቶቹን በድንጋይ እርከኖች አልምቷል።',
        'አንዳንድ የእርከን ግንቦች እስከ አምስት ሜትር ከፍታ አላቸው።',
        'ዋካ የሚባሉት የእንጨት ሐውልቶች የሞቱ ሰዎችን መስለው በመቃብር ላይ ይቆማሉ።',
      ],
      en: [
        'For 21 generations, the Konso people have shaped their dry hills with stone terraces.',
        'Some terrace walls stand as high as five metres.',
        'Carved wooden statues called waka stand over graves in the likeness of the dead.',
      ],
    },
    source: 'https://whc.unesco.org/en/list/1333/',
  },
];

/**
 * Pass rules for each place, modelled on how established typing tutors grade a lesson:
 * Typing.com gives one star for finishing and more at 90% and 95% accuracy; TypingClub sets a
 * speed goal and a minimum accuracy for every lesson, weighs errors more than speed, and needs
 * at least one star to move on; Keybr opens the next step only once a target speed is reached.
 * Here a place is passed when both the speed and the accuracy goal are met.
 */
export const PASS_RULES: Record<Difficulty, { wpm: number; accuracy: number }> = {
  easy: { wpm: 10, accuracy: 85 },
  medium: { wpm: 20, accuracy: 90 },
  hard: { wpm: 30, accuracy: 94 },
};

/**
 * Most fidel take about two keys each with a phonetic keyboard (k + a gives ካ), so the same
 * effort shows as fewer characters, and so fewer words, a minute in Amharic.
 */
export const AMHARIC_SPEED_FACTOR = 0.6;

/** The most a place ever asks for accuracy, so the last places stay fair. */
const MAX_ACCURACY = 97;

const FACT_COUNT: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

/**
 * The journey never ends: once every place of a round has its stamp, the next round opens
 * over the same route, with goals 15% faster each round, a point more accuracy, and longer
 * passages, like the rising levels of typing tutors. Goals stop rising at a top typist's pace.
 */
export const ROUND_SPEED_STEP = 0.15;
/** The fastest goal any place asks for, in English words a minute (Amharic is scaled as above). */
export const MAX_GOAL_WPM = 120;
const MAX_ROUND_ACCURACY = 98;

/** What a place asks for: a little more speed at every stop, more accuracy every second one, and more each round. */
export function passRule(index: number, difficulty: Difficulty, language: Language, round = 1): { wpm: number; accuracy: number } {
  const base = PASS_RULES[difficulty];
  const r = Math.max(1, Math.floor(round));
  const scale = language === 'amharic' ? AMHARIC_SPEED_FACTOR : 1;
  const speed = Math.min(MAX_GOAL_WPM, base.wpm * (1 + 0.05 * Math.max(0, index)) * (1 + ROUND_SPEED_STEP * (r - 1))) * scale;
  const accuracy = base.accuracy + Math.floor(Math.max(0, index) / 2) + (r - 1);
  return { wpm: Math.max(1, Math.round(speed)), accuracy: Math.min(r > 1 ? MAX_ROUND_ACCURACY : MAX_ACCURACY, accuracy) };
}

export interface RunResult {
  passed: boolean;
  /** 0 when not passed; 1 for a pass, 2 at 95% and a quarter above the speed goal, 3 at 98% and 60% above it. */
  stars: 0 | 1 | 2 | 3;
  rule: { wpm: number; accuracy: number };
  /** How far short of each goal the run was (0 when met), in the same rounded numbers shown. */
  short: { wpm: number; accuracy: number };
}

/** Grades a finished place against its pass rule. */
export function evaluateRun(index: number, wpm: number, accuracy: number, difficulty: Difficulty, language: Language, round = 1): RunResult {
  const rule = passRule(index, difficulty, language, round);
  const shownWpm = Math.round(wpm);
  const shownAccuracy = Math.round(accuracy);
  const passed = shownWpm >= rule.wpm && shownAccuracy >= rule.accuracy;
  let stars: RunResult['stars'] = 0;
  if (passed) {
    stars = 1;
    if (shownAccuracy >= 95 && shownWpm >= rule.wpm * 1.25) stars = 2;
    if (shownAccuracy >= 98 && shownWpm >= rule.wpm * 1.6) stars = 3;
  }
  return { passed, stars, rule, short: { wpm: Math.max(0, rule.wpm - shownWpm), accuracy: Math.max(0, rule.accuracy - shownAccuracy) } };
}

export function siteById(id: string): HeritageSite | undefined {
  return HERITAGE_SITES.find((s) => s.id === id);
}

/** The passage for a site: one, two or three facts by difficulty, and one more each round, in the game's language. */
export function heritagePassage(site: HeritageSite, language: Language, difficulty: Difficulty, round = 1): string {
  const facts = language === 'english' ? site.facts.en : site.facts.am;
  return facts.slice(0, Math.min(facts.length, FACT_COUNT[difficulty] + Math.max(0, Math.floor(round) - 1))).join(' ');
}

/** Points for a run: net speed, so accuracy counts as much as pace. */
export function journeyPoints(wpm: number, accuracy: number): number {
  return Math.max(0, Math.round(wpm * (accuracy / 100) * 10));
}

export interface SiteProgress {
  stars: number;
  bestWpm: number;
  plays: number;
}

export type JourneyProgress = Partial<Record<HeritageSiteId, SiteProgress>>;

function parseProgress(raw: unknown): JourneyProgress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: JourneyProgress = {};
  for (const site of HERITAGE_SITES) {
    const entry = (raw as Record<string, Partial<SiteProgress>>)[site.id];
    if (!entry || typeof entry !== 'object') continue;
    const stars = Math.min(3, Math.max(0, Math.round(Number(entry.stars) || 0)));
    out[site.id] = { stars, bestWpm: Math.max(0, Number(entry.bestWpm) || 0), plays: Math.max(0, Math.round(Number(entry.plays) || 0)) };
  }
  return out;
}

/** Rounds after the first, by round number. The first round keeps its own older key. */
function readRounds(): Record<string, unknown> {
  const raw = readStored<unknown>(STORAGE_KEYS.heritageRounds, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
}

/** Stamps, best speed and plays for each place in a round (the first round by default). */
export function getJourneyProgress(round = 1): JourneyProgress {
  if (round <= 1) return parseProgress(readStored<unknown>(STORAGE_KEYS.heritage, {}));
  return parseProgress(readRounds()[String(Math.floor(round))]);
}

function writeProgress(round: number, progress: JourneyProgress): void {
  if (round <= 1) writeStored(STORAGE_KEYS.heritage, progress);
  else writeStored(STORAGE_KEYS.heritageRounds, { ...readRounds(), [String(Math.floor(round))]: progress });
}

/** Whether every place in a round has its stamp. */
export function roundComplete(round: number, progress: JourneyProgress = getJourneyProgress(round)): boolean {
  return HERITAGE_SITES.every((s) => (progress[s.id]?.stars ?? 0) > 0);
}

/** The newest round open: the first one not yet complete. It always exists, so there is always a next goal. */
export function highestRound(): number {
  let round = 1;
  // A safety limit far beyond what anyone plays keeps bad saved data from looping forever.
  while (round < 1000 && roundComplete(round)) round += 1;
  return round;
}

/** A site opens once the one before it has a stamp; the first is always open. */
export function isSiteOpen(index: number, progress: JourneyProgress): boolean {
  if (index <= 0) return true;
  const before = HERITAGE_SITES[index - 1];
  return (progress[before.id]?.stars ?? 0) > 0;
}

export function totalStars(progress: JourneyProgress): number {
  return HERITAGE_SITES.reduce((sum, s) => sum + (progress[s.id]?.stars ?? 0), 0);
}

export interface JourneyRunOutcome extends RunResult {
  /** Stars this run added to the place's best. */
  gained: number;
  /** The place this run opened, if any. */
  opened: HeritageSite | null;
  /** The next place to play after a pass: the next on the route, or the first of the next round. */
  next: HeritageSite | null;
  /** The round of that next place. */
  nextRound: number;
  /** True when this pass completed the round for the first time. */
  roundDone: boolean;
  /** The best speed at this place in this round before this run (0 if never played). */
  previousBest: number;
  progress: JourneyProgress;
}

/** Saves a finished place and says what it earned. A place without a pass earns no stamp. */
export function saveJourneyRun(
  id: HeritageSiteId,
  wpm: number,
  accuracy: number,
  difficulty: Difficulty,
  language: Language = 'amharic',
  round = 1,
): JourneyRunOutcome {
  const r = Math.max(1, Math.floor(round));
  const before = getJourneyProgress(r);
  const index = HERITAGE_SITES.findIndex((s) => s.id === id);
  const result = evaluateRun(index, wpm, accuracy, difficulty, language, r);
  const previous = before[id];
  const next: JourneyProgress = {
    ...before,
    [id]: {
      stars: Math.max(result.stars, previous?.stars ?? 0),
      bestWpm: Math.max(Math.round(wpm), previous?.bestWpm ?? 0),
      plays: (previous?.plays ?? 0) + 1,
    },
  };
  writeProgress(r, next);
  const following = HERITAGE_SITES[index + 1] ?? null;
  const opened = following && !isSiteOpen(index + 1, before) && isSiteOpen(index + 1, next) ? following : null;
  const roundDone = !roundComplete(r, before) && roundComplete(r, next);
  const last = !following;
  return {
    ...result,
    gained: Math.max(0, result.stars - (previous?.stars ?? 0)),
    opened,
    next: result.passed ? (last ? (roundComplete(r, next) ? HERITAGE_SITES[0] : null) : following) : null,
    nextRound: last && result.passed && roundComplete(r, next) ? r + 1 : r,
    roundDone,
    previousBest: previous?.bestWpm ?? 0,
    progress: next,
  };
}
