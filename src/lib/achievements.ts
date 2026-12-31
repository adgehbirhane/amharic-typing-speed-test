import type { IconName } from '@/components/icons/Icon';
import { getLessonState, LADDER, START_FAMILIES } from '@/lib/lessons';
import {
  getActivity,
  getDailyGoalMinutes,
  getGameBests,
  getHistory,
  longestStreak,
  readStored,
  STORAGE_KEYS,
  writeStored,
  type Activity,
  type GameBest,
} from '@/lib/storage';
import type { HistoryEntry } from '@/lib/typing/types';
import { HERITAGE_SITES, getJourneyProgress } from '@/lib/games/heritage';

/**
 * Levels and badges, worked out from what the person has actually done (tests,
 * practice days, games, lessons), so they always match real progress and can't
 * drift out of step with the history.
 */

export interface AchievementData {
  history: HistoryEntry[];
  activity: Activity;
  goalMinutes: number;
  gameBests: Record<string, GameBest>;
  dailyDays: number;
  lessonFamilies: number;
  /** Heritage journey places with a stamp. */
  heritageStamps?: number;
}

export function readAchievementData(): AchievementData {
  const daily = readStored<Record<string, unknown>>(STORAGE_KEYS.daily, {});
  return {
    history: getHistory(),
    activity: getActivity(),
    goalMinutes: getDailyGoalMinutes(),
    gameBests: getGameBests(),
    dailyDays: daily && typeof daily === 'object' ? Object.keys(daily).length : 0,
    lessonFamilies: getLessonState().unlocked,
    heritageStamps: Object.values(getJourneyProgress()).filter((p) => (p?.stars ?? 0) > 0).length,
  };
}

/** Correct words typed in a saved test. */
function wordsTyped(entry: HistoryEntry): number {
  if (!entry.elapsedMs) return 0;
  return (entry.wpm * entry.elapsedMs) / 60000;
}

/**
 * Experience points: one per correct word (weighted by accuracy, so careless
 * speed earns less), plus small bonuses for finishing a test, a game, a daily
 * challenge and each new letter family.
 */
export function experience(data: AchievementData): number {
  let xp = 0;
  for (const entry of data.history) xp += Math.round(wordsTyped(entry) * (entry.accuracy / 100)) + 2;
  for (const best of Object.values(data.gameBests)) xp += (best.plays ?? 0) * 10;
  xp += data.dailyDays * 15;
  xp += Math.max(0, data.lessonFamilies - START_FAMILIES) * 25;
  return xp;
}

/** Total experience needed to reach a level: 0, 100, 300, 600, 1000… */
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  /** Experience gained inside this level, and needed for the next one. */
  into: number;
  span: number;
}

const TITLES: [number, string][] = [
  [20, 'ባለሙያ'],
  [15, 'ፈጣን'],
  [10, 'ብቁ'],
  [5, 'ተማሪ'],
  [1, 'ጀማሪ'],
];

export function levelInfo(xp: number): LevelInfo {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level += 1;
  const start = xpForLevel(level);
  const span = xpForLevel(level + 1) - start;
  const title = TITLES.find(([min]) => level >= min)![1];
  return { level, title, xp, into: xp - start, span };
}

export interface Badge {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  earned: (data: AchievementData) => boolean;
}

const amharic = (e: HistoryEntry) => (e.language ?? 'amharic') === 'amharic';
const fastTest = (min: number) => (d: AchievementData) => d.history.some((e) => amharic(e) && e.wpm >= min && e.accuracy >= 90);
const goalDays = (d: AchievementData) => Object.values(d.activity).filter((s) => s >= d.goalMinutes * 60).length;

export const BADGES: Badge[] = [
  { id: 'first-test', icon: 'check', title: 'የመጀመሪያ እርምጃ', description: 'የመጀመሪያ ፈተናዎን ጨርሰዋል።', earned: (d) => d.history.length >= 1 },
  { id: 'tests-10', icon: 'keyboard', title: 'ልምምድ ጀመረ', description: '10 ፈተናዎችን ጨርሰዋል።', earned: (d) => d.history.length >= 10 },
  { id: 'tests-50', icon: 'keyboard', title: 'ቋሚ ተለማማጅ', description: '50 ፈተናዎችን ጨርሰዋል።', earned: (d) => d.history.length >= 50 },
  { id: 'tests-200', icon: 'keyboard', title: 'የማይደክም', description: '200 ፈተናዎችን ጨርሰዋል።', earned: (d) => d.history.length >= 200 },
  { id: 'wpm-20', icon: 'zap', title: '20 ቃላት በደቂቃ', description: 'በአማርኛ 20 ቃላት በደቂቃ በ90%+ ትክክለኛነት።', earned: fastTest(20) },
  { id: 'wpm-30', icon: 'zap', title: '30 ቃላት በደቂቃ', description: 'በአማርኛ 30 ቃላት በደቂቃ በ90%+ ትክክለኛነት።', earned: fastTest(30) },
  { id: 'wpm-40', icon: 'zap', title: '40 ቃላት በደቂቃ', description: 'በአማርኛ 40 ቃላት በደቂቃ በ90%+ ትክክለኛነት።', earned: fastTest(40) },
  { id: 'wpm-60', icon: 'zap', title: '60 ቃላት በደቂቃ', description: 'በአማርኛ 60 ቃላት በደቂቃ በ90%+ ትክክለኛነት።', earned: fastTest(60) },
  {
    id: 'flawless',
    icon: 'target',
    title: 'እንከን የለሽ',
    description: 'ቢያንስ 25 ቃላትን ያለ አንድም ስህተት ጽፈዋል።',
    earned: (d) => d.history.some((e) => e.accuracy >= 100 && wordsTyped(e) >= 25),
  },
  { id: 'goal-1', icon: 'target', title: 'ግብ አሳካ', description: 'የዕለት ግብዎን አንድ ቀን አሳክተዋል።', earned: (d) => goalDays(d) >= 1 },
  { id: 'goal-10', icon: 'target', title: 'ግብ ጠባቂ', description: 'የዕለት ግብዎን 10 ቀናት አሳክተዋል።', earned: (d) => goalDays(d) >= 10 },
  { id: 'streak-3', icon: 'flame', title: '3 ቀን በተከታታይ', description: 'ሦስት ቀን ሳያቋርጡ ተለማምደዋል።', earned: (d) => longestStreak(d.activity) >= 3 },
  { id: 'streak-7', icon: 'flame', title: 'አንድ ሳምንት', description: 'ሰባት ቀን ሳያቋርጡ ተለማምደዋል።', earned: (d) => longestStreak(d.activity) >= 7 },
  { id: 'streak-30', icon: 'flame', title: 'አንድ ወር', description: '30 ቀን ሳያቋርጡ ተለማምደዋል።', earned: (d) => longestStreak(d.activity) >= 30 },
  { id: 'daily-1', icon: 'calendar', title: 'ዕለታዊ ተሳታፊ', description: 'የመጀመሪያውን ዕለታዊ ፈተና ወስደዋል።', earned: (d) => d.dailyDays >= 1 },
  { id: 'daily-7', icon: 'calendar', title: 'የሳምንቱ ዕለታዊ', description: '7 ዕለታዊ ፈተናዎችን ወስደዋል።', earned: (d) => d.dailyDays >= 7 },
  {
    id: 'all-games',
    icon: 'star',
    title: 'ተጫዋች',
    description: 'አራቱንም ጨዋታዎች ተጫውተዋል።',
    earned: (d) => ['car-race', 'word-rain', 'balloon-pop', 'typing-defense'].every((g) => (d.gameBests[g]?.plays ?? 0) > 0),
  },
  {
    id: 'heritage-all',
    icon: 'stela',
    title: 'የቅርስ ተጓዥ',
    description: 'በቅርስ ጉዞው ስምንቱንም ቦታዎች ጎብኝተዋል።',
    earned: (d) => (d.heritageStamps ?? 0) >= HERITAGE_SITES.length,
  },
  { id: 'lessons-10', icon: 'trend', title: 'ፊደል ተማሪ', description: '10 የፊደል ቤተሰቦችን ከፍተዋል።', earned: (d) => d.lessonFamilies >= 10 },
  { id: 'lessons-20', icon: 'trend', title: 'ፊደል አዋቂ', description: '20 የፊደል ቤተሰቦችን ከፍተዋል።', earned: (d) => d.lessonFamilies >= 20 },
  { id: 'lessons-all', icon: 'trophy', title: 'የፊደል ሊቅ', description: 'ሁሉንም የፊደል ቤተሰቦች ከፍተዋል።', earned: (d) => d.lessonFamilies >= LADDER.length },
];

export function earnedBadges(data: AchievementData): Set<string> {
  return new Set(BADGES.filter((b) => b.earned(data)).map((b) => b.id));
}

// ---------------------------------------------------------------------------
// What the person has already been told about, so each badge and level is announced once.

interface Seen {
  badges: string[];
  level: number;
}

export interface NewAchievements {
  badges: Badge[];
  level: LevelInfo | null;
}

/**
 * Compares what is earned now with what was last announced. The very first
 * time (no record yet) everything already earned is recorded silently, so
 * people who used the site before this feature are not flooded.
 */
export function takeNewAchievements(data: AchievementData = readAchievementData()): NewAchievements {
  const earned = earnedBadges(data);
  const level = levelInfo(experience(data));
  const seen = readStored<Seen | null>(STORAGE_KEYS.achievementsSeen, null);
  if (!seen || !Array.isArray(seen.badges)) {
    writeStored(STORAGE_KEYS.achievementsSeen, { badges: [...earned], level: level.level });
    return { badges: [], level: null };
  }
  const known = new Set(seen.badges);
  const fresh = BADGES.filter((b) => earned.has(b.id) && !known.has(b.id));
  const levelUp = level.level > (seen.level ?? 1) ? level : null;
  if (fresh.length > 0 || levelUp || level.level !== seen.level) {
    writeStored(STORAGE_KEYS.achievementsSeen, { badges: [...new Set([...known, ...earned])], level: level.level });
  }
  return { badges: fresh, level: levelUp };
}

const LEVEL_TITLES_EN: Record<string, string> = { ባለሙያ: 'Expert', ፈጣን: 'Fast', ብቁ: 'Skilled', ተማሪ: 'Learner', ጀማሪ: 'Beginner' };

const BADGES_EN: Record<string, { title: string; description: string }> = {
  'first-test': { title: 'First step', description: 'You finished your first test.' },
  'tests-10': { title: 'Getting started', description: 'You finished 10 tests.' },
  'tests-50': { title: 'Regular', description: 'You finished 50 tests.' },
  'tests-200': { title: 'Tireless', description: 'You finished 200 tests.' },
  'wpm-20': { title: '20 WPM', description: '20 WPM in Amharic at 90%+ accuracy.' },
  'wpm-30': { title: '30 WPM', description: '30 WPM in Amharic at 90%+ accuracy.' },
  'wpm-40': { title: '40 WPM', description: '40 WPM in Amharic at 90%+ accuracy.' },
  'wpm-60': { title: '60 WPM', description: '60 WPM in Amharic at 90%+ accuracy.' },
  flawless: { title: 'Flawless', description: 'You typed at least 25 words without a single mistake.' },
  'goal-1': { title: 'Goal reached', description: 'You reached your daily goal on one day.' },
  'goal-10': { title: 'Goal keeper', description: 'You reached your daily goal on 10 days.' },
  'streak-3': { title: '3 day streak', description: 'You practised three days in a row.' },
  'streak-7': { title: 'One week', description: 'You practised seven days in a row.' },
  'streak-30': { title: 'One month', description: 'You practised 30 days in a row.' },
  'daily-1': { title: 'Daily player', description: 'You took your first daily challenge.' },
  'daily-7': { title: 'Daily regular', description: 'You took 7 daily challenges.' },
  'all-games': { title: 'Gamer', description: 'You played all four games.' },
  'heritage-all': { title: 'Heritage traveller', description: 'You visited all eight places on the heritage journey.' },
  'lessons-10': { title: 'Letter student', description: 'You unlocked 10 letter families.' },
  'lessons-20': { title: 'Letter expert', description: 'You unlocked 20 letter families.' },
  'lessons-all': { title: 'Fidel master', description: 'You unlocked every letter family.' },
};

/** A badge's name and description in the interface language. */
export function badgeText(badge: Badge, locale: 'am' | 'en'): { title: string; description: string } {
  return locale === 'en' && BADGES_EN[badge.id] ? BADGES_EN[badge.id] : { title: badge.title, description: badge.description };
}

/** A level's title in the interface language. */
export function levelTitle(level: LevelInfo, locale: 'am' | 'en'): string {
  return locale === 'en' ? (LEVEL_TITLES_EN[level.title] ?? level.title) : level.title;
}
