'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell, improvementTip, type GameSummary } from './GameShell';
import { HudItem } from './WordGamePlayer';
import { TypingArea, type TypingAreaHandle } from '@/components/typing/TypingArea';
import { useTypingSession, type FinishDetails } from '@/hooks/useTypingSession';
import type { PlayStatus } from '@/hooks/useWordGame';
import { gameById } from '@/lib/games/registry';
import { getGameBests, getGameSettings, saveGameResult, saveGameSettings, type GameSettings } from '@/lib/storage';
import { isHumanResult, wordSpans } from '@/lib/typing/metrics';
import { racePassage } from '@/lib/typing/text';
import { recordPractice } from '@/lib/progress';
import type { Difficulty, TypingResult } from '@/lib/typing/types';
import { defineText, useText } from '@/hooks/useText';
import { LevelPicker } from './LevelPicker';
import { getLadder, saveLevelRun } from '@/lib/games/levels';

const BOT_KEYS: Record<string, 'Abebe' | 'Selam' | 'Kebede'> = { አበበ: 'Abebe', ሰላም: 'Selam', ከበደ: 'Kebede' };

const TEXT = defineText(
  {
    loc: 'am',
    yourBest: 'የእርስዎ ምርጥ',
    place: 'የወጡበት ቦታ',
    placeOf: (p: number, n: number) => `${p}ኛ ከ${n}`,
    time: 'ጊዜ',
    sec: (n: number) => `${n}ሰ`,
    fixed: 'የታረሙ ስህተቶች',
    tooFast: 'ይህ ውጤት ሰው ከሚተይበው በላይ ፈጣን ስለሆነ አልተቀመጠም። የቃል ጥቆማ (autocomplete) ካለ ያጥፉት።',
    cleared: (n: number) => `ደረጃ ${n}ን አሸነፉ!`,
    notCleared: (n: number) => `ደረጃ ${n}ን ለማለፍ አንደኛ ይውጡ`,
    opened: (n: number) => `ደረጃ ${n} ተከፍቷል፤ ተወዳዳሪዎቹ ይበልጥ ፈጣን ናቸው።`,
    nextLevel: 'ቀጣዩ ደረጃ',
    fastest: (wpm: number) => `ፈጣኑ ተወዳዳሪ ${wpm} WPM`,
    distance: 'ርቀት',
    i1: 'ከታች ያለውን አንቀጽ ይተይቡ። መኪናዎ የሚሄደው በትክክል ሲተይቡ ብቻ ነው።',
    i2: 'ስህተት ከሠሩ እስኪያርሙት ድረስ መኪናዎ ይቆማል።',
    i3: 'ከሦስት ተወዳዳሪዎች ጋር ይወዳደራሉ፤ አንደኛ ሲወጡ ቀጣዩ ደረጃ ይከፈታል፤ ተወዳዳሪዎቹም በየደረጃው ይፈጥናሉ። ምርጥ ውጤትዎ እንደ ጥላ መኪና አብሮ ይሮጣል።',
    you: 'እርስዎ',
    Abebe: 'አበበ',
    Selam: 'ሰላም',
    Kebede: 'ከበደ',
  },
  {
    loc: 'en',
    yourBest: 'Your best',
    place: 'Place',
    placeOf: (p: number, n: number) => `${p} of ${n}`,
    time: 'Time',
    sec: (n: number) => `${n}s`,
    fixed: 'Corrected',
    tooFast: 'This result was faster than a person can type, so it was not saved. Turn off autocomplete if it is on.',
    cleared: (n: number) => `Level ${n} cleared!`,
    notCleared: (n: number) => `Finish first to clear level ${n}`,
    opened: (n: number) => `Level ${n} is open, with faster rivals.`,
    nextLevel: 'Next level',
    fastest: (wpm: number) => `Fastest rival ${wpm} WPM`,
    distance: 'Distance',
    i1: 'Type the passage below. Your car moves only when you type correctly.',
    i2: 'If you make a mistake, your car stops until you fix it.',
    i3: 'You race three rivals. Finish first to open the next level, where the rivals are faster. Your best result runs along as a ghost car.',
    you: 'You',
    Abebe: 'Abebe',
    Selam: 'Selam',
    Kebede: 'Kebede',
  },
);


export interface Racer {
  name: string;
  wpm: number;
  color: string;
  ghost?: boolean;
}

/** Computer racers for each difficulty, slowest first. */
export const BOTS: Record<Difficulty, Racer[]> = {
  easy: [
    { name: 'አበበ', wpm: 8, color: '#3b82f6' },
    { name: 'ሰላም', wpm: 12, color: '#22c55e' },
    { name: 'ከበደ', wpm: 16, color: '#a855f7' },
  ],
  medium: [
    { name: 'አበበ', wpm: 16, color: '#3b82f6' },
    { name: 'ሰላም', wpm: 22, color: '#22c55e' },
    { name: 'ከበደ', wpm: 28, color: '#a855f7' },
  ],
  hard: [
    { name: 'አበበ', wpm: 28, color: '#3b82f6' },
    { name: 'ሰላም', wpm: 36, color: '#22c55e' },
    { name: 'ከበደ', wpm: 45, color: '#a855f7' },
  ],
};

/** Each level makes the rivals this much faster than the level before. */
export const LEVEL_SPEED_STEP = 0.08;
/** The rivals never go faster than a top typist. */
export const MAX_RIVAL_WPM = 150;

/** The rivals at a level: the difficulty's three cars, 8% faster for every level above the first. */
export function botsForLevel(difficulty: Difficulty, level: number): Racer[] {
  const factor = 1 + LEVEL_SPEED_STEP * (Math.max(1, Math.floor(level)) - 1);
  return BOTS[difficulty].map((b) => ({ ...b, wpm: Math.min(MAX_RIVAL_WPM, Math.round(b.wpm * factor)) }));
}

const PLAYER_COLOR = '#f97316';
const COUNTDOWN = 3;

/**
 * A racer's progress (0-1) after `elapsedMs`, for a text of `words` words. A
 * small wobble keeps the computer cars from moving like clockwork, but they
 * still finish exactly when their WPM says.
 */
export function racerProgress(wpm: number, words: number, elapsedMs: number, seed: number): number {
  if (words === 0 || wpm <= 0) return 0;
  const finishMs = (words / wpm) * 60000;
  const t = Math.min(1, elapsedMs / finishMs);
  const wobble = Math.sin(t * Math.PI * 3 + seed) * 0.02 * Math.sin(t * Math.PI);
  return Math.max(0, Math.min(1, t + wobble));
}

/** Length of the correct prefix: the car only moves for correct characters. */
export function correctPrefix(text: string, input: string): number {
  let i = 0;
  while (i < input.length && i < text.length && input[i] === text[i]) i++;
  return i;
}

/** Place (1 = first) of a player who finished in `playerMs` against racers. */
export function finishPlace(playerMs: number, racers: Racer[], words: number): number {
  return 1 + racers.filter((r) => (words / r.wpm) * 60000 < playerMs).length;
}

export function Car({ color, highlight }: { color: string; highlight?: boolean }) {
  return (
    <svg viewBox="0 0 64 28" className={`h-7 w-14 drop-shadow ${highlight ? 'scale-110' : ''}`} aria-hidden="true">
      <path d="M6 18 L12 9 Q14 6 18 6 L38 6 Q42 6 45 9 L52 14 L58 15 Q62 16 62 20 L62 22 L2 22 L2 19 Q2 18 6 18 Z" fill={color} />
      <path d="M16 9 L22 9 L22 14 L12 14 Z M25 9 L37 9 Q40 9 42 11 L45 14 L25 14 Z" fill="#dbeafe" opacity="0.9" />
      <circle cx="16" cy="22" r="5" fill="#1f2937" />
      <circle cx="16" cy="22" r="2" fill="#9ca3af" />
      <circle cx="48" cy="22" r="5" fill="#1f2937" />
      <circle cx="48" cy="22" r="2" fill="#9ca3af" />
    </svg>
  );
}

export function Lane({ name, progress, color, you, ghost, wpm }: { name: string; progress: number; color: string; you?: boolean; ghost?: boolean; wpm?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-20 shrink-0 truncate text-sm sm:w-28 ${you ? 'font-semibold text-main' : 'text-sub'}`}>
        {name}
        {wpm !== undefined && <span className="ml-1 text-xs opacity-70">{wpm}</span>}
      </div>
      <div className="relative h-10 flex-1 rounded-md border-y border-dashed border-sub/40 bg-sub-alt/40">
        <div className="absolute inset-y-0 right-0 w-2 bg-[repeating-linear-gradient(0deg,var(--text-color)_0_4px,var(--bg-color)_4px_8px)] opacity-60" />
        <div
          className={`absolute top-1/2 -translate-y-1/2 transition-[left] duration-150 ease-linear ${ghost ? 'opacity-40' : ''}`}
          style={{ left: `calc(${progress} * (100% - 3.75rem))` }}
        >
          <Car color={color} highlight={you} />
        </div>
      </div>
    </div>
  );
}

export function CarRace() {
  const T = useText(TEXT);
  const game = gameById('car-race');
  const [settings, setSettings] = useState<GameSettings>({ difficulty: 'easy', language: 'amharic' });
  const [status, setStatus] = useState<PlayStatus>('ready');
  const [countdown, setCountdown] = useState(COUNTDOWN);
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [ghostWpm, setGhostWpm] = useState<number | null>(null);
  const [raceKey, setRaceKey] = useState(0);
  const [level, setLevel] = useState(1);
  const [unlocked, setUnlocked] = useState(1);
  const [best, setBest] = useState(0);
  const [nextReady, setNextReady] = useState(false);
  const levelRef = useRef(level);
  levelRef.current = level;
  const nextRef = useRef(nextReady);
  nextRef.current = nextReady;
  const areaRef = useRef<TypingAreaHandle>(null);

  useEffect(() => {
    const saved = getGameSettings();
    setSettings(saved);
    setGhostWpm(getGameBests()['car-race']?.wpm ?? null);
    // Open the newest level for this difficulty.
    const ladder = getLadder('car-race', saved.difficulty);
    setUnlocked(ladder.unlocked);
    setLevel(ladder.unlocked);
    setBest(ladder.best[String(ladder.unlocked)] ?? 0);
  }, []);

  const pickLevel = useCallback((next: number, difficulty = settingsRef.current.difficulty) => {
    const ladder = getLadder('car-race', difficulty);
    const l = Math.min(Math.max(1, next), ladder.unlocked);
    setUnlocked(ladder.unlocked);
    setLevel(l);
    setBest(ladder.best[String(l)] ?? 0);
    setNextReady(false);
  }, []);

  const racers = useMemo<Racer[]>(() => {
    const bots = botsForLevel(settings.difficulty, level).map((b) => ({ ...b, name: T[BOT_KEYS[b.name] ?? 'you'] }));
    return ghostWpm && ghostWpm > 0
      ? [...bots, { name: T.yourBest, wpm: ghostWpm, color: PLAYER_COLOR, ghost: true }]
      : bots;
  }, [settings.difficulty, level, ghostWpm, T]);

  const racersRef = useRef(racers);
  racersRef.current = racers;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const handleFinish = useCallback(
    (result: TypingResult, details: FinishDetails) => {
      const human = isHumanResult(result);
      const notice = human
        ? recordPractice(result.elapsedMs / 1000, { language: settingsRef.current.language, ...details })
        : null;
      const words = wordSpans(details.text).length;
      const place = finishPlace(result.elapsedMs, racersRef.current, words);
      const wpm = Math.round(result.wpm);
      const current = levelRef.current;
      const cleared = human && place === 1;
      const outcome = human ? saveLevelRun('car-race', settingsRef.current.difficulty, current, wpm, cleared) : null;
      if (outcome) {
        setUnlocked(outcome.ladder.unlocked);
        setBest(outcome.ladder.best[String(current)] ?? 0);
      }
      setNextReady(cleared);
      const saved = human
        ? saveGameResult('car-race', { score: wpm, wpm, accuracy: Math.round(result.accuracy) })
        : { previousBest: getGameBests()['car-race']?.score ?? null, isNewBest: false };
      setSummary({
        score: wpm,
        wpm: result.wpm,
        accuracy: result.accuracy,
        previousBest: saved.previousBest,
        isNewBest: saved.isNewBest,
        headline: human ? (cleared ? T.cleared(current) : T.notCleared(current)) : undefined,
        missed: human && !cleared,
        againLabel: cleared ? T.nextLevel : undefined,
        details: [
          { label: T.place, value: T.placeOf(place, racersRef.current.length + 1) },
          { label: T.time, value: T.sec(Math.round(result.elapsedMs / 1000)) },
          { label: T.fixed, value: result.mistakes },
        ],
        tip: !human
          ? T.tooFast
          : cleared
            ? { icon: 'trophy', text: T.opened(current + 1) }
            : improvementTip(result.accuracy, result.wpm, T.loc as 'am' | 'en'),
        notice,
      });
      setStatus('over');
    },
    [T],
  );

  const createText = useCallback(
    () => racePassage(settings.language, settings.difficulty),
    // A new passage for every race.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.language, settings.difficulty, raceKey],
  );

  const session = useTypingSession({
    createText,
    language: settings.language,
    configKey: `${settings.language}-${settings.difficulty}-${level}-${raceKey}`,
    startOnType: false,
    requireCorrect: true,
    onFinish: handleFinish,
  });

  const changeSettings = (next: GameSettings) => {
    setSettings(next);
    saveGameSettings(next);
    // Each difficulty has its own ladder: open its newest level.
    if (next.difficulty !== settings.difficulty) pickLevel(getLadder('car-race', next.difficulty).unlocked, next.difficulty);
  };

  const statusRef = useRef(status);
  statusRef.current = status;

  const begin = useCallback(() => {
    // After a win, the main button (or Enter) races the next level.
    if (statusRef.current === 'over' && nextRef.current) {
      const next = levelRef.current + 1;
      setLevel(next);
      setBest(getLadder('car-race', settingsRef.current.difficulty).best[String(next)] ?? 0);
      setNextReady(false);
    }
    setSummary(null);
    // Keep the passage the player has already seen; a new one only for the next race.
    if (statusRef.current === 'over') setRaceKey((k) => k + 1);
    setGhostWpm(getGameBests()['car-race']?.wpm ?? null);
    setCountdown(COUNTDOWN);
    setStatus('countdown');
  }, []);

  const giveUp = useCallback(() => {
    setStatus('ready');
    setRaceKey((k) => k + 1);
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

  // The passage is enabled once the race starts; focus it then.
  useEffect(() => {
    if (status === 'playing') requestAnimationFrame(() => areaRef.current?.focus());
  }, [status]);

  const words = wordSpans(session.text).length;
  const playerProgress = session.text.length ? correctPrefix(session.text, session.input) / session.text.length : 0;
  const elapsed = session.elapsedMs;

  return (
    <GameShell
      game={game}
      settings={settings}
      onSettingsChange={changeSettings}
      status={status}
      countdown={countdown}
      canPause={false}
      actions={
        <LevelPicker
          level={level}
          unlocked={unlocked}
          onChange={(l) => pickLevel(l)}
          disabled={status === 'playing' || status === 'countdown'}
          best={best || undefined}
          note={T.fastest(Math.max(...botsForLevel(settings.difficulty, level).map((b) => b.wpm)))}
        />
      }
      hud={
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <HudItem label="WPM" value={Math.round(session.liveWpm)} />
          <HudItem label={T.time} value={T.sec(Math.floor(elapsed / 1000))} />
          <HudItem label={T.distance} value={`${Math.round(playerProgress * 100)}%`} />
        </div>
      }
      instructions={[
        T.i1,
        T.i2,
        T.i3,
      ]}
      summary={summary}
      onStart={begin}
      onPause={giveUp}
      onResume={begin}
    >
      <div className="space-y-2 rounded-2xl border border-sub-alt p-3 sm:p-4" data-testid="race-track">
        <Lane name={T.you} progress={playerProgress} color={PLAYER_COLOR} you />
        {racers.map((r, i) => (
          <Lane
            key={r.name + r.wpm}
            name={r.name}
            wpm={r.wpm}
            ghost={r.ghost}
            color={r.color}
            progress={status === 'playing' || status === 'over' ? racerProgress(r.wpm, words, elapsed, i) : 0}
          />
        ))}
        <div className="pt-4">
          <TypingArea
            ref={areaRef}
            text={session.text}
            input={session.input}
            language={settings.language}
            onInput={session.handleInput}
            disabled={status !== 'playing'}
            lines={3}
          />
        </div>
      </div>
    </GameShell>
  );
}
