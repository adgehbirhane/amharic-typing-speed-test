import { getHistory, readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';

export type OnboardingStatus = 'new' | 'done' | 'skipped';

export interface OnboardingRecord {
  status: OnboardingStatus;
  /** Speed from the short placement test, if it was taken. */
  startWpm?: number;
  at?: number;
}

export function getOnboarding(): OnboardingRecord {
  const raw = readStored<Partial<OnboardingRecord> | null>(STORAGE_KEYS.onboarding, null);
  if (raw && (raw.status === 'done' || raw.status === 'skipped')) {
    return { status: raw.status, startWpm: typeof raw.startWpm === 'number' ? raw.startWpm : undefined, at: raw.at };
  }
  return { status: 'new' };
}

export function finishOnboarding(status: 'done' | 'skipped', startWpm?: number, at = Date.now()): void {
  writeStored(STORAGE_KEYS.onboarding, { status, startWpm, at });
}

/** The welcome card shows only to people who have not taken a test or set up yet. */
export function shouldWelcome(): boolean {
  return getOnboarding().status === 'new' && getHistory().length === 0;
}

/** Where to go after setup: beginners learn the letters first, others go to the daily challenge. */
export function recommendedStart(wpm: number | undefined, locale: 'am' | 'en' = 'am'): { href: string; label: string; reason: string } {
  const en = locale === 'en';
  if (wpm === undefined || wpm < 15) {
    return en
      ? { href: '/lessons', label: 'Start the lessons', reason: 'The letter lessons start with a few letters and build your speed step by step.' }
      : { href: '/lessons', label: 'ትምህርቱን ይጀምሩ', reason: 'በፊደል ትምህርቱ ከጥቂት ፊደላት ጀምረው ደረጃ በደረጃ ይፈጥናሉ።' };
  }
  if (wpm < 30) {
    return en
      ? { href: '/lessons', label: 'Continue the lessons', reason: 'The lessons train the letters you are still learning; try the daily challenge too.' }
      : { href: '/lessons', label: 'ትምህርቱን ይቀጥሉ', reason: 'ትምህርቱ ያልለመዷቸውን ፊደላት ያለማምድዎታል፤ ዕለታዊ ፈተናውንም ይሞክሩ።' };
  }
  return en
    ? { href: '/daily', label: 'Take the daily challenge', reason: 'You already type well. The daily challenge helps you practise every day.' }
    : { href: '/daily', label: 'ዕለታዊ ፈተናውን ይውሰዱ', reason: 'ጥሩ ፍጥነት አለዎት። ዕለታዊ ፈተናው በየቀኑ እንዲለማመዱ ይረዳዎታል።' };
}
