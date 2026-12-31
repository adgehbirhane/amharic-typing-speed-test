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

export const STAR_TARGET_WPM: Record<Difficulty, number> = { easy: 15, medium: 25, hard: 35 };
const FACT_COUNT: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

export function siteById(id: string): HeritageSite | undefined {
  return HERITAGE_SITES.find((s) => s.id === id);
}

/** The passage for a site: one, two or three facts by difficulty, in the game's language. */
export function heritagePassage(site: HeritageSite, language: Language, difficulty: Difficulty): string {
  const facts = language === 'english' ? site.facts.en : site.facts.am;
  return facts.slice(0, FACT_COUNT[difficulty]).join(' ');
}

/** One star for finishing, two for a clean steady run, three for clean and on target. */
export function starsFor(wpm: number, accuracy: number, difficulty: Difficulty): 1 | 2 | 3 {
  const target = STAR_TARGET_WPM[difficulty];
  if (accuracy >= 97 && wpm >= target) return 3;
  if (accuracy >= 92 && wpm >= target * 0.6) return 2;
  return 1;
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

export function getJourneyProgress(): JourneyProgress {
  const raw = readStored<unknown>(STORAGE_KEYS.heritage, {});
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

/** A site opens once the one before it has a stamp; the first is always open. */
export function isSiteOpen(index: number, progress: JourneyProgress): boolean {
  if (index <= 0) return true;
  const before = HERITAGE_SITES[index - 1];
  return (progress[before.id]?.stars ?? 0) > 0;
}

export function totalStars(progress: JourneyProgress): number {
  return HERITAGE_SITES.reduce((sum, s) => sum + (progress[s.id]?.stars ?? 0), 0);
}

export interface JourneyRunOutcome {
  stars: 1 | 2 | 3;
  /** Stars this run added to the site's best. */
  gained: number;
  /** The site this run opened, if any. */
  opened: HeritageSite | null;
  progress: JourneyProgress;
}

/** Saves a finished site and says what it earned. */
export function saveJourneyRun(id: HeritageSiteId, wpm: number, accuracy: number, difficulty: Difficulty): JourneyRunOutcome {
  const before = getJourneyProgress();
  const stars = starsFor(wpm, accuracy, difficulty);
  const previous = before[id];
  const next: JourneyProgress = {
    ...before,
    [id]: {
      stars: Math.max(stars, previous?.stars ?? 0),
      bestWpm: Math.max(Math.round(wpm), previous?.bestWpm ?? 0),
      plays: (previous?.plays ?? 0) + 1,
    },
  };
  writeStored(STORAGE_KEYS.heritage, next);
  const index = HERITAGE_SITES.findIndex((s) => s.id === id);
  const following = HERITAGE_SITES[index + 1];
  const opened = following && !isSiteOpen(index + 1, before) && isSiteOpen(index + 1, next) ? following : null;
  return { stars, gained: Math.max(0, stars - (previous?.stars ?? 0)), opened, progress: next };
}
