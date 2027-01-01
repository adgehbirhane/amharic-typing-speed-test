'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { GameShell, improvementTip, type GameSummary } from '../GameShell';
import { TypingArea, type TypingAreaHandle } from '@/components/typing/TypingArea';
import { useTypingSession, type FinishDetails } from '@/hooks/useTypingSession';
import type { PlayStatus } from '@/hooks/useWordGame';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useOptions } from '@/hooks/useOptions';
import { gameById } from '@/lib/games/registry';
import {
  HERITAGE_SITES,
  getJourneyProgress,
  highestRound,
  roundComplete,
  ROUND_SPEED_STEP,
  heritagePassage,
  isSiteOpen,
  journeyPoints,
  passRule,
  saveJourneyRun,
  totalStars,
  type HeritageSite,
  type HeritageSiteId,
  type JourneyProgress,
} from '@/lib/games/heritage';
import { getGameBests, getGameSettings, saveGameResult, saveGameSettings, type GameSettings } from '@/lib/storage';
import { isHumanResult } from '@/lib/typing/metrics';
import { recordPractice } from '@/lib/progress';
import { playChime } from '@/lib/sound';
import type { TypingResult } from '@/lib/typing/types';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';
import { correctPrefix } from '../CarRace';
import { LANDMARKS } from './landmarks';
import { startAmbience, type Ambience } from './ambience';

const HeritageScene = dynamic(() => import('./HeritageScene'), { ssr: false, loading: () => <SceneLoading /> });

const TEXT = defineText(
  {
    loc: 'am',
    map: 'የጉዞ ካርታ',
    passport: 'ፓስፖርት',
    locked: (name: string) => `${name}ን ሲጨርሱ ይከፈታል`,
    listed: (year: number) => `ዩኔስኮ ${year}`,
    biosphere: (year: number) => `የዩኔስኮ ባዮስፌር ${year}`,
    place: 'ቦታ',
    stars: 'ኮከቦች',
    time: 'ጊዜ',
    sec: (n: number) => `${n}ሰ`,
    built: 'ተገንብቷል',
    tooFast: 'ይህ ውጤት ሰው ከሚተይበው በላይ ፈጣን ስለሆነ አልተቀመጠም።',
    i1: 'ከካርታው ቦታ ይምረጡ። ስለ ቦታው ያለውን ጽሑፍ ሲተይቡ በቦታው ውስጥ ይጓዛሉ፤ እያንዳንዱ ትክክለኛ ፊደል ወደፊት ያራምድዎታል።',
    i2: 'ስህተት ሲሠሩ እስኪያርሙት ድረስ ይቆማሉ። በትክክል እና በቋሚ ፍጥነት መተየብ እስከ ሦስት ኮከብ ያስገኛል።',
    fix: 'ለመቀጠል ስህተቱን ያርሙ',
    landmarks: 'የተጎበኙ ምልክቶች',
    i3: 'የቦታውን የፍጥነት እና የትክክለኛነት ግብ ሲያሟሉ ማኅተም ያገኛሉ፤ ቀጣዩ ቦታም በራሱ ይጀምራል። ግቡ በየቦታው ይጨምራል፤ ከመጨረሻው ቦታ በኋላ ፈጣን ግብና ረጅም አንቀጽ ያለው አዲስ ዙር ይጀምራል።',
    noWebgl: 'ይህ መሣሪያ 3D ማሳየት አይችልም፤ ጨዋታው ግን እንደተለመደው ይሠራል።',
    loading: 'ቦታው እየተዘጋጀ ነው…',
    view: (name: string) => `${name}፣ በ3D የተሠራ ሞዴል`,
    stamp: 'ማኅተም',
    source: 'ምንጭ',
    fullscreen: 'ሙሉ ገጽ',
    passed: (name: string) => `${name}ን አልፈዋል!`,
    notPassed: 'ገና አላለፉም',
    goal: 'ለማለፍ',
    goalValue: (wpm: number, acc: number) => `${wpm} WPM · ${acc}%`,
    goalLine: (wpm: number, acc: number) => `ይህን ቦታ ለማለፍ ቢያንስ ${wpm} WPM እና ${acc}% ትክክለኛነት ያስፈልጋል።`,
    missing: (wpm: number, acc: number, gotWpm: number, gotAcc: number) => `ለማለፍ ${wpm} WPM እና ${acc}% ትክክለኛነት ያስፈልጋል፤ እርስዎ ${gotWpm} WPM በ${gotAcc}% ተይበዋል። እንደገና ይሞክሩ።`,
    nextIn: (name: string, n: number) => `ቀጣዩ ቦታ ${name} በ${n} ሰከንድ ይጀምራል`,
    nextPaused: (name: string) => `ቀጣዩ ቦታ: ${name}`,
    goNow: 'ቀጣዩ ቦታ',
    pause: 'ቆይ',
    resumeNext: 'ቀጥል',
    replay: 'ይህን ቦታ እንደገና',
    retry: 'እንደገና ሞክር',
    exitFullscreen: 'ከሙሉ ገጽ ውጣ',
    hintKeys: 'ከሙሉ ገጽ ለመውጣት Esc ይጫኑ',
    hintTouch: 'ከሙሉ ገጽ ለመውጣት ከላይ በቀኝ ያለውን ቁልፍ ይንኩ',
    quitWalk: 'ጉዞውን አቁም',
    round: (n: number) => `ዙር ${n}`,
    rounds: 'ዙሮች',
    roundGoal: (pct: number) => `ግቦቹ ከዙር 1 በ${pct}% ይፈጥናሉ፤ አንቀጾቹም ይረዝማሉ`,
    roundDone: (n: number) => `ዙር ${n}ን ጨረሱ! ዙር ${n + 1} ተከፍቷል፤ ግቦቹ ፈጣን፣ አንቀጾቹም ረጅም ናቸው።`,
    nextRoundIn: (n: number, name: string, s: number) => `ዙር ${n} በ${name} በ${s} ሰከንድ ይጀምራል`,
    nextRoundPaused: (n: number, name: string) => `ቀጣዩ፦ ዙር ${n}፣ ${name}`,
    bestHere: (wpm: number) => `እዚህ ያስመዘገቡት ምርጥ፦ ${wpm} WPM`,
    newBestHere: (wpm: number, before: number) => `በዚህ ቦታ አዲስ ክብረ ወሰን፦ ${wpm} WPM (ከዚህ በፊት ${before})`,
    soundOn: 'የቦታውን ድምፅ አጥፋ',
    soundOff: 'የቦታውን ድምፅ አብራ',
  },
  {
    loc: 'en',
    map: 'Journey map',
    passport: 'Passport',
    locked: (name: string) => `Opens when you finish ${name}`,
    listed: (year: number) => `UNESCO ${year}`,
    biosphere: (year: number) => `UNESCO Biosphere ${year}`,
    place: 'Place',
    stars: 'Stars',
    time: 'Time',
    sec: (n: number) => `${n}s`,
    built: 'built',
    tooFast: 'This result was faster than a person can type, so it was not saved.',
    i1: 'Choose a place on the map, then type its passage. You travel through the place as you type: every correct letter takes you further.',
    i2: 'A mistake stops you until you fix it. Clean, steady typing earns up to three stars.',
    fix: 'Fix the mistake to keep going',
    landmarks: 'Landmarks reached',
    i3: 'Meet the place’s speed and accuracy goal to earn its stamp, and the next place starts by itself. The goal rises at each place, and after the last place a new round begins with faster goals and longer passages.',
    noWebgl: 'This device cannot show 3D, but the game works as usual.',
    loading: 'Preparing the place…',
    view: (name: string) => `${name}, a 3D model`,
    stamp: 'Stamp',
    source: 'Source',
    fullscreen: 'Fullscreen',
    passed: (name: string) => `${name} passed!`,
    notPassed: 'Not passed yet',
    goal: 'To pass',
    goalValue: (wpm: number, acc: number) => `${wpm} WPM · ${acc}%`,
    goalLine: (wpm: number, acc: number) => `To pass this place you need at least ${wpm} WPM and ${acc}% accuracy.`,
    missing: (wpm: number, acc: number, gotWpm: number, gotAcc: number) => `To pass you need ${wpm} WPM and ${acc}% accuracy. You typed ${gotWpm} WPM at ${gotAcc}%. Try again.`,
    nextIn: (name: string, n: number) => `${name} starts in ${n} seconds`,
    nextPaused: (name: string) => `Next place: ${name}`,
    goNow: 'Next place',
    pause: 'Wait',
    resumeNext: 'Continue',
    replay: 'Replay this place',
    retry: 'Try again',
    exitFullscreen: 'Exit fullscreen',
    hintKeys: 'Press Esc to leave fullscreen',
    hintTouch: 'Tap the button at the top right to leave fullscreen',
    quitWalk: 'Stop the walk',
    round: (n: number) => `Round ${n}`,
    rounds: 'Rounds',
    roundGoal: (pct: number) => `Goals ${pct}% faster than round 1, with longer passages`,
    roundDone: (n: number) => `Round ${n} complete! Round ${n + 1} is open, with faster goals and longer passages.`,
    nextRoundIn: (n: number, name: string, s: number) => `Round ${n} starts at ${name} in ${s} seconds`,
    nextRoundPaused: (n: number, name: string) => `Next: round ${n}, ${name}`,
    bestHere: (wpm: number) => `Your best here: ${wpm} WPM`,
    newBestHere: (wpm: number, before: number) => `New best at this place: ${wpm} WPM (was ${before})`,
    soundOn: 'Turn off the sounds of the place',
    soundOff: 'Turn on the sounds of the place',
  },
);

type Locale = 'am' | 'en';

function canUseWebGL(): boolean {
  if (typeof window === 'undefined' || typeof WebGLRenderingContext === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Phones and older laptops get the scene without shadows and at a lower resolution. */
function isLiteDevice(): boolean {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || Boolean(n.connection?.saveData);
}

function SceneLoading() {
  return <div className="absolute inset-0 animate-pulse bg-sub-alt/40" aria-hidden="true" />;
}

function Stars({ count, size = 14, label }: { count: number; size?: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label ?? `${count}/3`}>
      {[0, 1, 2].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={i < count ? 'text-main' : 'text-sub/40'}>
          <path
            d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z"
            fill={i < count ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

function siteName(site: HeritageSite, loc: Locale) {
  return loc === 'en' ? site.name.en : site.name.am;
}

/** The route across the country: one stop per place, with its stars or a lock. */
function JourneyMap({
  selected,
  progress,
  onSelect,
  disabled,
  fresh,
  round,
  rounds,
  onRound,
}: {
  selected: HeritageSiteId;
  progress: JourneyProgress;
  onSelect: (id: HeritageSiteId) => void;
  disabled: boolean;
  fresh: HeritageSiteId | null;
  round: number;
  rounds: number;
  onRound: (round: number) => void;
}) {
  const T = useText(TEXT);
  const loc = T.loc as Locale;
  return (
    <div className="space-y-2">
    {rounds > 1 && (
      <div className="flex flex-wrap items-center gap-2 text-xs" data-testid="journey-rounds">
        <div role="group" aria-label={T.rounds} className="flex flex-wrap gap-1">
          {Array.from({ length: rounds }, (_, i) => i + 1).map((r) => {
            const done = r < rounds || roundComplete(r);
            return (
              <button
                key={r}
                type="button"
                disabled={disabled}
                aria-pressed={r === round}
                onClick={() => onRound(r)}
                className={`rounded-full border px-2.5 py-1 font-medium transition-colors ${
                  r === round ? 'border-main bg-main text-bg' : 'border-sub-alt text-text hover:border-main/60'
                } disabled:opacity-60`}
              >
                {T.round(r)}
                {done && <span aria-hidden="true"> ✓</span>}
              </button>
            );
          })}
        </div>
        {round > 1 && <span className="text-sub">{T.roundGoal(Math.round(ROUND_SPEED_STEP * (round - 1) * 100))}</span>}
      </div>
    )}
    <nav aria-label={T.map} className="flex items-center gap-3">
      <ol className="flex min-w-0 flex-1 snap-x items-stretch gap-1 overflow-x-auto pb-1" data-testid="journey-map">
        {HERITAGE_SITES.map((site, i) => {
          const open = isSiteOpen(i, progress);
          const stars = progress[site.id]?.stars ?? 0;
          const active = site.id === selected;
          return (
            <li key={site.id} className="relative flex shrink-0 snap-start items-center">
              {i > 0 && <span className={`mx-0.5 h-px w-3 sm:w-5 ${open ? 'bg-main/50' : 'bg-sub/25'}`} aria-hidden="true" />}
              <button
                type="button"
                disabled={!open || disabled}
                onClick={() => onSelect(site.id)}
                aria-current={active ? 'step' : undefined}
                title={open ? siteName(site, loc) : T.locked(siteName(HERITAGE_SITES[i - 1], loc))}
                className={`journey-stop group flex min-w-[4.75rem] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-xs transition-colors ${
                  active ? 'bg-main/12 text-main' : open ? 'text-text hover:bg-sub-alt/60' : 'text-sub/60'
                } ${!open ? 'cursor-not-allowed' : ''} disabled:hover:bg-transparent`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[0.7rem] font-semibold tabular-nums ${
                    active ? 'border-main bg-main text-bg' : stars ? 'border-main/60 text-main' : 'border-sub/40'
                  } ${fresh === site.id ? 'journey-fresh' : ''}`}
                  aria-hidden="true"
                >
                  {open ? (
                    i + 1
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="5" y="11" width="14" height="9" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                  )}
                </span>
                <span className="max-w-[5.5rem] truncate font-medium">{siteName(site, loc)}</span>
                <Stars count={stars} size={10} />
              </button>
            </li>
          );
        })}
      </ol>
      <div className="hidden shrink-0 flex-col items-end text-xs sm:flex" data-testid="passport-total">
        <span className="text-sub">{T.passport}</span>
        <span className="text-base font-semibold tabular-nums text-main">
          {totalStars(progress)}
          <span className="text-sub">/{HERITAGE_SITES.length * 3}</span>
        </span>
      </div>
    </nav>
    </div>
  );
}

/** A 2D card in place of the 3D view where the device cannot draw it. */
function Poster({ site, loc }: { site: HeritageSite; loc: Locale }) {
  const T = useText(TEXT);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-main/10 to-transparent p-6 text-center" data-testid="heritage-poster">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-main/12 text-main">
        <Icon name="stela" size={36} motion="enter" strokeWidth={1.5} />
      </span>
      <p className="text-xl font-semibold text-text">{siteName(site, loc)}</p>
      <p className="max-w-sm text-sm text-sub">{T.noWebgl}</p>
    </div>
  );
}

/** The passport stamp that lands on the view when a place is finished. */
/** The countdown to the next place after a pass, with a way to wait or play this place again. */
function AdvancePanel({
  text,
  left,
  paused,
  reduced,
  onToggle,
  onReplay,
  toggleLabel,
  replayLabel,
}: {
  text: string;
  left: number;
  paused: boolean;
  reduced: boolean;
  onToggle: () => void;
  onReplay: () => void;
  toggleLabel: string;
  replayLabel: string;
}) {
  const share = Math.max(0, Math.min(1, left / ADVANCE_SECONDS));
  return (
    <div className="mt-5 rounded-xl border border-sub-alt bg-sub-alt/30 p-3 text-left" data-testid="heritage-advance" aria-live="polite">
      <p className="text-sm font-medium text-text">{text}</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sub-alt" aria-hidden="true">
        <div
          className={`h-full rounded-full bg-main ${reduced ? '' : 'transition-[width] duration-1000 ease-linear'}`}
          style={{ width: `${(paused ? share : Math.max(0, (left - 1) / ADVANCE_SECONDS)) * 100}%` }}
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onToggle} className="config-button text-sm" data-testid="heritage-advance-toggle" aria-pressed={paused}>
          {toggleLabel}
        </button>
        <button type="button" onClick={onReplay} className="config-button text-sm" data-testid="heritage-replay">
          {replayLabel}
        </button>
      </div>
    </div>
  );
}

function Stamp({ site, stars, loc }: { site: HeritageSite; stars: number; loc: Locale }) {
  const T = useText(TEXT);
  return (
    <div className="journey-stamp pointer-events-none absolute right-3 top-3 flex h-28 w-28 flex-col items-center justify-center rounded-full border-[3px] border-double border-main text-center text-main sm:right-5 sm:top-5 sm:h-32 sm:w-32" aria-hidden="true">
      <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em]">{T.stamp}</span>
      <span className="mt-0.5 max-w-[5.5rem] text-sm font-bold leading-tight">{siteName(site, loc)}</span>
      <span className="mt-1">
        <Stars count={stars} size={12} />
      </span>
    </div>
  );
}

function firstSite(progress: JourneyProgress): HeritageSiteId {
  // The furthest open place that still has no stamp, or the last open one.
  let pick: HeritageSiteId = HERITAGE_SITES[0].id;
  for (let i = 0; i < HERITAGE_SITES.length; i++) {
    if (!isSiteOpen(i, progress)) break;
    pick = HERITAGE_SITES[i].id;
    if (!progress[pick]) break;
  }
  return pick;
}

const COUNTDOWN = 3;
const SOUND_KEY = 'amharic-typing-heritage-sound';
/** Seconds before the next place starts by itself after a pass. */
const ADVANCE_SECONDS = 6;

export function HeritageJourney() {
  const T = useText(TEXT);
  const loc = T.loc as Locale;
  const game = gameById('heritage-journey');
  const options = useOptions();
  const reduced = usePrefersReducedMotion();
  const [settings, setSettings] = useState<GameSettings>({ difficulty: 'easy', language: 'amharic' });
  const [progress, setProgress] = useState<JourneyProgress>({});
  const [round, setRound] = useState(1);
  const [rounds, setRounds] = useState(1);
  const roundRef = useRef(round);
  roundRef.current = round;
  const [siteId, setSiteId] = useState<HeritageSiteId>(HERITAGE_SITES[0].id);
  const [status, setStatus] = useState<PlayStatus>('ready');
  const [countdown, setCountdown] = useState(COUNTDOWN);
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [lastStars, setLastStars] = useState(0);
  const [pendingNext, setPendingNext] = useState<HeritageSite | null>(null);
  const [pendingRound, setPendingRound] = useState(1);
  const pendingRoundRef = useRef(pendingRound);
  pendingRoundRef.current = pendingRound;
  const [advanceLeft, setAdvanceLeft] = useState(ADVANCE_SECONDS);
  const [advancePaused, setAdvancePaused] = useState(false);
  const pendingRef = useRef<HeritageSite | null>(null);
  pendingRef.current = pendingNext;
  const [fresh, setFresh] = useState<HeritageSiteId | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [landmark, setLandmark] = useState(-1);
  const [view, setView] = useState<{ webgl: boolean; lite: boolean } | null>(null);
  const areaRef = useRef<TypingAreaHandle>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const fullscreen = useFullscreen(gameRef);
  const screenRef = useRef(fullscreen);
  screenRef.current = fullscreen;
  const [soundOn, setSoundOn] = useState(true);
  const ambience = useRef<Ambience | null>(null);
  useEffect(() => {
    try {
      setSoundOn(window.localStorage.getItem(SOUND_KEY) !== 'off');
    } catch {
      // Private mode: keep the default.
    }
  }, []);
  // On entering the full-window view (which has no browser notice), or on a touch screen, a
  // short line says how to leave, as browsers do for their own fullscreen.
  const [hint, setHint] = useState<string | null>(null);
  useEffect(() => {
    if (!fullscreen.mode) {
      setHint(null);
      return;
    }
    const touch = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (fullscreen.mode === 'native' && !touch) return;
    setHint(touch ? T.hintTouch : T.hintKeys);
    const id = window.setTimeout(() => setHint(null), 2800);
    return () => window.clearTimeout(id);
  }, [fullscreen.mode, T]);

  // F fills the screen (except while typing the passage); Esc leaves fullscreen before anything else.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      // Keys in the top bar's menus are theirs.
      if (target instanceof Element && target.closest('header')) return;
      if (e.key === 'Escape' && screenRef.current.active) {
        e.preventDefault();
        e.stopPropagation();
        void screenRef.current.exit();
        return;
      }
      if ((e.key === 'f' || e.key === 'F') && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        void screenRef.current.toggle();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const toggleSound = () => {
    setSoundOn((on) => {
      try {
        window.localStorage.setItem(SOUND_KEY, on ? 'off' : 'on');
      } catch {
        // Not saved; it still applies now.
      }
      return !on;
    });
  };

  useEffect(() => {
    // Start in the newest round open, at its furthest place without a stamp.
    const top = highestRound();
    const saved = getJourneyProgress(top);
    setSettings(getGameSettings());
    setRound(top);
    setRounds(top);
    setProgress(saved);
    setSiteId(firstSite(saved));
    setView({ webgl: canUseWebGL(), lite: isLiteDevice() });
  }, []);

  const site = useMemo(() => HERITAGE_SITES.find((s) => s.id === siteId) ?? HERITAGE_SITES[0], [siteId]);
  const goal = passRule(HERITAGE_SITES.findIndex((x) => x.id === site.id), settings.difficulty, settings.language, round);
  const bestHere = progress[site.id]?.bestWpm ?? 0;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const siteRef = useRef(site);
  siteRef.current = site;
  const volumeRef = useRef(options.volume);
  volumeRef.current = options.volume;

  const handleFinish = useCallback(
    (result: TypingResult, details: FinishDetails) => {
      const current = siteRef.current;
      const human = isHumanResult(result);
      const notice = human ? recordPractice(result.elapsedMs / 1000, { language: settingsRef.current.language, ...details }) : null;
      const score = journeyPoints(result.wpm, result.accuracy);
      const playedRound = roundRef.current;
      const outcome = human ? saveJourneyRun(current.id, result.wpm, result.accuracy, settingsRef.current.difficulty, settingsRef.current.language, playedRound) : null;
      const saved = human
        ? saveGameResult('heritage-journey', { score, wpm: Math.round(result.wpm), accuracy: Math.round(result.accuracy) })
        : { previousBest: getGameBests()['heritage-journey']?.score ?? null, isNewBest: false };
      const journey = outcome?.progress ?? getJourneyProgress(playedRound);
      if (outcome?.roundDone) setRounds((n) => Math.max(n, playedRound + 1));
      setProgress(journey);
      setFresh(outcome?.opened?.id ?? null);
      setLastStars(outcome?.stars ?? 0);
      if (outcome?.passed) playChime(volumeRef.current);
      setPendingNext(outcome?.next ?? null);
      setPendingRound(outcome?.nextRound ?? playedRound);
      setAdvanceLeft(ADVANCE_SECONDS);
      setAdvancePaused(false);
      const loc = T.loc as Locale;
      const beatBest = outcome && outcome.previousBest > 0 && Math.round(result.wpm) > outcome.previousBest;
      setSummary({
        score,
        wpm: result.wpm,
        accuracy: result.accuracy,
        previousBest: saved.previousBest,
        isNewBest: saved.isNewBest,
        headline: outcome ? (outcome.passed ? T.passed(siteName(current, loc)) : T.notPassed) : undefined,
        missed: outcome ? !outcome.passed : undefined,
        againLabel: outcome && !outcome.passed ? T.retry : undefined,
        details: [
          { label: T.place, value: playedRound > 1 ? `${siteName(current, loc)} · ${T.round(playedRound)}` : siteName(current, loc) },
          ...(outcome ? [{ label: T.goal, value: T.goalValue(outcome.rule.wpm, outcome.rule.accuracy) }] : []),
          { label: T.stars, value: <Stars count={outcome?.stars ?? 0} /> },
          { label: T.passport, value: `${totalStars(journey)}/${HERITAGE_SITES.length * 3}` },
          { label: T.time, value: T.sec(Math.round(result.elapsedMs / 1000)) },
        ],
        tip: !human
          ? T.tooFast
          : outcome && !outcome.passed
            ? T.missing(outcome.rule.wpm, outcome.rule.accuracy, Math.round(result.wpm), Math.round(result.accuracy))
            : outcome?.roundDone
              ? { icon: 'trophy', text: T.roundDone(playedRound) }
              : beatBest
                ? { icon: 'party', text: T.newBestHere(Math.round(result.wpm), outcome.previousBest) }
                : improvementTip(result.accuracy, result.wpm, loc),
        notice,
      });
      setStatus('over');
    },
    [T],
  );

  const createText = useCallback(
    () => heritagePassage(site, settings.language, settings.difficulty, round),
    // A fresh session for each run, even of the same place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [site, settings.language, settings.difficulty, round, runKey],
  );

  const session = useTypingSession({
    createText,
    language: settings.language,
    configKey: `${site.id}-${settings.language}-${settings.difficulty}-${round}-${runKey}`,
    startOnType: false,
    requireCorrect: true,
    onFinish: handleFinish,
  });

  const changeSettings = (next: GameSettings) => {
    setSettings(next);
    saveGameSettings(next);
  };

  const statusRef = useRef(status);
  statusRef.current = status;

  const replay = useCallback(() => {
    setPendingNext(null);
    setSummary(null);
    setLandmark(-1);
    setFresh(null);
    if (statusRef.current === 'over') setRunKey((k) => k + 1);
    setCountdown(COUNTDOWN);
    setStatus('countdown');
  }, []);

  /** Travels on to the next place and starts it after the usual 3, 2, 1. */
  const goNext = useCallback(() => {
    const next = pendingRef.current;
    if (!next) return;
    const nextRound = pendingRoundRef.current;
    setPendingNext(null);
    if (nextRound !== roundRef.current) {
      setRound(nextRound);
      setRounds((n) => Math.max(n, nextRound));
      setProgress(getJourneyProgress(nextRound));
    }
    setSiteId(next.id);
    setSummary(null);
    setLandmark(-1);
    setFresh(null);
    setRunKey((k) => k + 1);
    setCountdown(COUNTDOWN);
    setStatus('countdown');
  }, []);

  // Enter, or the main button, goes on to the next place after a pass; otherwise it plays again.
  const begin = useCallback(() => {
    if (statusRef.current === 'over' && pendingRef.current) goNext();
    else replay();
  }, [goNext, replay]);

  // After a pass, the next place starts by itself unless the person waits.
  useEffect(() => {
    if (status !== 'over' || !pendingNext || advancePaused) return;
    if (advanceLeft <= 0) {
      goNext();
      return;
    }
    const id = window.setTimeout(() => setAdvanceLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(id);
  }, [status, pendingNext, advancePaused, advanceLeft, goNext]);

  const giveUp = useCallback(() => {
    setPendingNext(null);
    setStatus('ready');
    setRunKey((k) => k + 1);
  }, []);

  const pickRound = (r: number) => {
    if (r === round) return;
    const saved = getJourneyProgress(r);
    setPendingNext(null);
    setRound(r);
    setProgress(saved);
    setSiteId(firstSite(saved));
    setLandmark(-1);
    setSummary(null);
    setStatus('ready');
    setRunKey((k) => k + 1);
  };

  const choose = (id: HeritageSiteId) => {
    if (id === siteId && status === 'ready') return;
    setPendingNext(null);
    setLandmark(-1);
    setSiteId(id);
    setSummary(null);
    setStatus('ready');
    setRunKey((k) => k + 1);
  };

  const onLandmark = useCallback((index: number) => {
    if (statusRef.current === 'playing') setLandmark(index);
  }, []);

  const startSession = session.start;
  useEffect(() => {
    if (status !== 'countdown') return;
    if (countdown <= 0) {
      startSession();
      setStatus('playing');
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => window.clearTimeout(id);
  }, [status, countdown, startSession]);

  useEffect(() => {
    if (status === 'playing') requestAnimationFrame(() => areaRef.current?.focus());
    // Bring the whole scene, with the passage at its foot, into view for the walk.
    if (status === 'countdown') stageRef.current?.scrollIntoView?.({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  }, [status, reduced]);

  const correct = correctPrefix(session.text, session.input);
  const typed = session.text.length ? correct / session.text.length : 0;
  const walked = status === 'over' ? 1 : status === 'playing' ? typed : 0;
  const mistake = status === 'playing' && session.input.length > correct;
  const yearLabel = site.id === 'tana' ? T.biosphere(site.listed) : T.listed(site.listed);
  const marks = LANDMARKS[site.id];
  // Without the 3D view, landmarks are counted from the typing itself.
  const passed = marks.reduce((last, l, i) => (walked >= l.at - 0.02 ? i : last), -1);
  const reachedMark = view?.webgl ? landmark : status === 'playing' || status === 'over' ? passed : -1;

  // The sounds of the place play during a walk, once the person has pressed Start.
  const audible = soundOn && options.volume > 0 && (status === 'countdown' || status === 'playing' || status === 'over');
  useEffect(() => {
    if (!audible) return;
    ambience.current = startAmbience(site.id, options.volume);
    return () => {
      ambience.current?.stop();
      ambience.current = null;
    };
  }, [audible, site.id, options.volume]);

  // A footstep (or a paddle stroke on the lake) for every word typed correctly.
  const words = session.text.slice(0, correct).split(' ').length - 1;
  const lastWords = useRef(0);
  useEffect(() => {
    if (words > lastWords.current && status === 'playing') ambience.current?.step();
    lastWords.current = words;
  }, [words, status]);

  const immersive = fullscreen.active;
  useWakeLock(status === 'playing' || status === 'countdown');
  return (
    <div ref={gameRef} className={immersive ? 'heritage-immersive' : undefined} data-testid="heritage-game">
    <GameShell
      game={game}
      settings={settings}
      onSettingsChange={changeSettings}
      status={status}
      countdown={countdown}
      canPause={false}
      immersive={immersive}
      hud={immersive ? null : <JourneyMap selected={siteId} progress={progress} onSelect={choose} disabled={status === 'playing' || status === 'countdown'} fresh={fresh} round={round} rounds={rounds} onRound={pickRound} />}
      instructions={[T.i1, T.i2, T.i3]}
      summary={
        summary && pendingNext && status === 'over'
          ? {
              ...summary,
              againLabel: T.goNow,
              extra: (
                <AdvancePanel
                  text={
                    pendingRound !== round
                      ? advancePaused
                        ? T.nextRoundPaused(pendingRound, siteName(pendingNext, loc))
                        : T.nextRoundIn(pendingRound, siteName(pendingNext, loc), advanceLeft)
                      : advancePaused
                        ? T.nextPaused(siteName(pendingNext, loc))
                        : T.nextIn(siteName(pendingNext, loc), advanceLeft)
                  }
                  left={advanceLeft}
                  paused={advancePaused}
                  reduced={reduced}
                  onToggle={() => setAdvancePaused((p) => !p)}
                  onReplay={replay}
                  toggleLabel={advancePaused ? T.resumeNext : T.pause}
                  replayLabel={T.replay}
                />
              ),
            }
          : summary
      }
      onStart={begin}
      onPause={giveUp}
      onResume={begin}
    >
      <div
        className={`heritage-stage relative w-full overflow-hidden bg-sub-alt/20 ${
          immersive ? `h-full ${mistake ? 'shadow-[inset_0_0_0_3px_var(--error-color)]' : ''}` : `h-[min(68vh,38rem)] min-h-[24rem] rounded-2xl border ${mistake ? 'border-error/70' : 'border-sub-alt'}`
        }`}
        data-testid="heritage-stage"
        ref={stageRef}
      >
        {view === null ? (
          <SceneLoading />
        ) : view.webgl ? (
          <HeritageScene
            siteId={site.id}
            progress={walked}
            done={status === 'over'}
            reduced={reduced}
            lite={view.lite}
            locale={loc}
            label={T.view(siteName(site, loc))}
            onLandmark={onLandmark}
          />
        ) : (
          <Poster site={site} loc={loc} />
        )}

        {/* Top: the place, the landmarks passed, and the pace. */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-gradient-to-b from-black/50 to-transparent text-white ${immersive ? 'safe-top z-30 pb-6 sm:px-5' : 'z-10 p-3 sm:p-4'}`}>
          <div className="min-w-0">
            <p className="flex min-w-0 items-center gap-2 truncate text-lg font-semibold drop-shadow sm:text-xl">
              <span className="truncate">{siteName(site, loc)}</span>
              {round > 1 && (
                <span className="shrink-0 rounded-full bg-main px-2 py-0.5 text-[0.7rem] font-semibold text-bg" data-testid="heritage-round">
                  {T.round(round)}
                </span>
              )}
            </p>
            <p className="truncate text-xs text-white/80 sm:text-sm">{loc === 'en' ? site.place.en : site.place.am}</p>
            {status === 'ready' && (
              <p className="mt-1 truncate text-xs font-medium text-white/90 sm:text-sm" data-testid="heritage-goal">
                {T.goalLine(goal.wpm, goal.accuracy)}
                {bestHere > 0 && <span className="ml-2 text-white/75">· {T.bestHere(bestHere)}</span>}
              </p>
            )}
            <ol className="mt-2 flex items-center gap-1.5" aria-label={T.landmarks}>
              {marks.map((l, i) => (
                <li
                  key={i}
                  className={`h-1.5 w-6 rounded-full transition-colors ${i <= reachedMark && status !== 'ready' ? 'bg-main' : 'bg-white/35'}`}
                  title={loc === 'en' ? l.en : l.am}
                />
              ))}
            </ol>
          </div>
          <div className="flex shrink-0 items-start gap-3">
          {status === 'playing' ? (
            <div className="shrink-0 text-right text-xs text-white/85 drop-shadow">
              <span className="text-lg font-semibold tabular-nums text-white">{Math.round(session.liveWpm)}</span> WPM
              <div className="tabular-nums">{T.sec(Math.floor(session.elapsedMs / 1000))}</div>
            </div>
          ) : (
            !(status === 'over' && lastStars > 0) && <span className="shrink-0 rounded-md bg-black/35 px-2 py-0.5 text-[0.7rem] font-medium text-white/90">{yearLabel}</span>
          )}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              className="stage-button pointer-events-auto !px-0"
              aria-label={soundOn ? T.soundOn : T.soundOff}
              aria-pressed={soundOn}
              title={soundOn ? T.soundOn : T.soundOff}
              data-testid="heritage-sound"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4z" />
                {soundOn ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6M21 9l-5 6" />}
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                void fullscreen.toggle().then(() => status === 'playing' && areaRef.current?.focus());
              }}
              className="stage-button !px-0"
              aria-label={immersive ? T.exitFullscreen : T.fullscreen}
              aria-pressed={immersive}
              title={`${immersive ? T.exitFullscreen : T.fullscreen} (${immersive ? 'Esc' : 'F'})`}
              data-testid="heritage-fullscreen"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {immersive ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
              </svg>
            </button>
            {immersive && (status === 'playing' || status === 'countdown') && (
              <button type="button" onClick={giveUp} className="stage-button !px-0" aria-label={T.quitWalk} title={T.quitWalk} data-testid="heritage-quit">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            )}
          </div>
          </div>
        </div>

        {hint && (
          <div className="fullscreen-hint pointer-events-none absolute left-1/2 top-20 z-40 max-w-[90%] rounded-full bg-black/65 px-4 py-1.5 text-center text-sm text-white backdrop-blur" role="status" data-testid="fullscreen-hint">
            {hint}
          </div>
        )}

        {/* A landmark just reached. */}
        {status === 'playing' && reachedMark >= 0 && (
          <div key={reachedMark} className="heritage-reached pointer-events-none absolute left-1/2 top-[22%] -translate-x-1/2 rounded-full bg-black/55 px-4 py-1.5 text-sm font-medium text-white backdrop-blur" aria-live="polite">
            {loc === 'en' ? marks[reachedMark].en : marks[reachedMark].am}
          </div>
        )}

        {status === 'over' && lastStars > 0 && <Stamp site={site} stars={lastStars} loc={loc} />}

        {/* Bottom: the passage, typed right here in the scene. */}
        <div className={`absolute inset-x-0 bottom-0 z-10 ${immersive ? 'safe-bottom sm:px-6' : 'p-2 sm:p-4'}`}>
          <div className={`heritage-hud mx-auto ${immersive ? 'max-w-4xl' : 'max-w-3xl'} rounded-2xl border bg-bg/80 p-3 shadow-xl backdrop-blur-md sm:p-4 ${mistake ? 'border-error/80' : 'border-white/10'}`}>
            <TypingArea
              ref={areaRef}
              text={session.text}
              input={session.input}
              language={settings.language}
              onInput={session.handleInput}
              disabled={status !== 'playing'}
              lines={2}
            />
            <div className="mt-2 flex items-center gap-3 text-xs text-sub">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-sub/20">
                <div className="h-full rounded-full bg-main transition-[width] duration-200" style={{ width: `${typed * 100}%` }} />
              </div>
              {mistake ? (
                <span className="font-medium text-error" role="status">{T.fix}</span>
              ) : (
                <span>
                  {T.source}:{' '}
                  <a href={site.source} target="_blank" rel="noreferrer" className="pointer-events-auto underline decoration-sub/40 underline-offset-2 hover:text-text">
                    UNESCO
                  </a>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </GameShell>
    </div>
  );
}
