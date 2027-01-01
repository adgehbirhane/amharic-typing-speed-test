'use client';

import React, { useCallback, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { difficultyLabel, languageLabel } from '@/lib/typing/labels';
import { gameText, type GameInfo } from '@/lib/games/registry';
import type { GameSettings } from '@/lib/storage';
import type { Difficulty, Language } from '@/lib/typing/types';
import type { PlayStatus } from '@/hooks/useWordGame';
import { Icon } from '@/components/icons/Icon';
import { NoticeText, type Notice } from '@/components/ui/NoticeText';
import { cardChips, ShareImageButton, SITE_HOST } from '@/components/share/ShareImageButton';
import { defineText, useText } from '@/hooks/useText';
import type { Locale } from '@/lib/i18n/messages';

const TEXT = defineText(
  {
    loc: 'am',
    allGames: 'ሁሉም ጨዋታዎች',
    quit: 'ተወው',
    start: 'ጀምር',
    go: 'ጀምር!',
    paused: 'ቆሟል',
    resume: 'ቀጥል',
    newBest: 'አዲስ ምርጥ ውጤት',
    previous: (n: number) => ` (የበፊቱ ${n})`,
    over: 'ጨዋታው አልቋል',
    score: 'ነጥብ',
    wpm: 'ቃላት በደቂቃ',
    accuracy: 'ትክክለኛነት',
    best: 'ምርጥ:',
    again: 'እንደገና ተጫወት',
    other: 'ሌላ ጨዋታ',
  },
  {
    loc: 'en',
    allGames: 'All games',
    quit: 'Quit',
    start: 'Start',
    go: 'Go!',
    paused: 'Paused',
    resume: 'Resume',
    newBest: 'New best score',
    previous: (n: number) => ` (was ${n})`,
    over: 'Game over',
    score: 'Score',
    wpm: 'WPM',
    accuracy: 'Accuracy',
    best: 'Best:',
    again: 'Play again',
    other: 'Other games',
  },
);


export interface GameSummary {
  score: number;
  wpm: number;
  accuracy: number;
  previousBest: number | null;
  isNewBest: boolean;
  /** Extra lines such as "Best combo: 12". */
  details: { label: string; value: React.ReactNode }[];
  /** One sentence on what to work on next. */
  tip?: Notice | string;
  /** Streak or daily goal news. */
  notice?: Notice | string | null;
  /** A heading in place of "Game over" or "New best score", such as "Place passed". */
  headline?: string;
  /** Whether the headline reports a miss, shown in the error colour. */
  missed?: boolean;
  /** Extra content above the buttons, such as a countdown to the next level. */
  extra?: React.ReactNode;
  /** A label for the main button in place of "Play again". */
  againLabel?: string;
}

interface GameShellProps {
  game: GameInfo;
  settings: GameSettings;
  onSettingsChange: (settings: GameSettings) => void;
  status: PlayStatus;
  countdown: number;
  hud?: React.ReactNode;
  /** Shown between the score bar and the play area, never covered by the start and end screens. */
  stage?: React.ReactNode;
  /** Extra controls shown first at the top right, such as a fullscreen button. */
  actions?: React.ReactNode;
  instructions: string[];
  /** What this level asks for, shown on the start screen. */
  goal?: React.ReactNode;
  summary: GameSummary | null;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  /** Races cannot pause: Escape and the button give up instead. */
  canPause?: boolean;
  children: React.ReactNode;
  input?: React.ReactNode;
  /**
   * Fullscreen play: the play area fills the screen edge to edge, the page's header, score bar
   * and settings step aside, and the start, pause and end screens float over the game as cards.
   */
  immersive?: boolean;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const LANGUAGES: Language[] = ['amharic', 'english'];

/** Shared frame for every game: settings, score bar, overlays and keyboard shortcuts. */
export function GameShell({
  game,
  settings,
  onSettingsChange,
  status,
  countdown,
  hud,
  stage,
  actions,
  instructions,
  goal,
  summary,
  onStart,
  onPause,
  onResume,
  canPause = true,
  children,
  input,
  immersive = false,
}: GameShellProps) {
  const T = useText(TEXT);
  // Escape pauses and resumes; Enter starts from the start and end screens.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // An open dialog (such as the share preview) has the keyboard to itself.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === 'Escape') {
        if (status === 'playing' || status === 'countdown') onPause();
        else if (status === 'paused') onResume();
      } else if (e.key === 'Enter' && (status === 'ready' || status === 'over')) {
        // Enter on a focused button or link presses that control, not Start.
        if (e.target instanceof Element && e.target.closest('button, a')) return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, onPause, onResume, onStart]);

  const idle = status === 'ready' || status === 'over';

  const settingsBar = (
    <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-sub-alt/55 px-2 py-1.5 text-sm">
      <OptionGroup
        label="Difficulty"
        options={DIFFICULTIES}
        value={settings.difficulty}
        onChange={(difficulty) => onSettingsChange({ ...settings, difficulty })}
        format={(d) => difficultyLabel(T.loc as Locale, d)}
      />
      <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
      <OptionGroup
        label="Language"
        options={LANGUAGES}
        value={settings.language}
        onChange={(language) => onSettingsChange({ ...settings, language })}
        format={(l) => languageLabel(l)}
      />
    </div>
  );

  const overlays = status !== 'playing' && (
    <div
      className={
        immersive
          ? 'game-immersive-overlay absolute inset-0 z-20 flex items-center justify-center p-4'
          : 'absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-bg/80 p-4 backdrop-blur-sm'
      }
    >
      <div className={immersive && status !== 'countdown' ? 'game-immersive-card' : 'contents'}>
        {status === 'ready' && (
          <div className="max-w-md text-center" data-testid="game-ready">
            {immersive && <h2 className="mb-2 text-xl font-semibold text-text">{gameText(game, T.loc as Locale).title}</h2>}
            <p className="text-text">{gameText(game, T.loc as Locale).description}</p>
            <ul className="mt-4 space-y-1 text-left text-sm text-sub">
              {instructions.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            {goal && (
              <div className="mt-4 rounded-xl border border-main/30 bg-main/10 px-4 py-2.5 text-sm text-text" data-testid="game-goal">
                {goal}
              </div>
            )}
            {immersive && <div className="mt-4">{settingsBar}</div>}
            <button type="button" onClick={onStart} className="btn-primary mt-6">
              {T.start} <kbd className="kbd">Enter</kbd>
            </button>
          </div>
        )}
        {status === 'countdown' && (
          <div className={`text-7xl font-bold tabular-nums text-main ${immersive ? 'game-immersive-count' : ''}`} aria-live="assertive">
            {countdown > 0 ? countdown : T.go}
          </div>
        )}
        {status === 'paused' && (
          <div className="text-center">
            <p className="text-2xl font-semibold text-main">{T.paused}</p>
            <button type="button" onClick={onResume} className="btn-primary mt-4">
              {T.resume} <kbd className="kbd">Esc</kbd>
            </button>
          </div>
        )}
        {status === 'over' && summary && <GameOver summary={summary} onStart={onStart} title={gameText(game, T.loc as Locale).title} />}
      </div>
    </div>
  );

  if (immersive) {
    return (
      <div className="game-immersive" data-testid="game-immersive">
        <h1 className="sr-only">{gameText(game, T.loc as Locale).title}</h1>
        <div className="relative h-full w-full">
          {children}
          {overlays}
        </div>
        {input}
      </div>
    );
  }

  return (
    <div className="page page-gutter">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/games" className="config-button flex items-center p-2" aria-label="All games" title={T.allGames}>
            <ArrowLeft size={18} />
          </Link>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-main/12 text-main" aria-hidden="true">
            <Icon name={game.icon} size={22} motion="enter" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold leading-tight text-text sm:text-2xl">{gameText(game, T.loc as Locale).title}</h1>
            {T.loc === 'am' && <p className="text-xs text-sub">{game.englishTitle}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        {actions}
        {idle ? (
          settingsBar
        ) : !canPause ? (
          <button type="button" onClick={onPause} className="config-button flex items-center gap-1">
            {T.quit} <span className="text-xs">Esc</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={status === 'paused' ? onResume : onPause}
            className="config-button flex items-center gap-1"
            aria-label={status === 'paused' ? 'Resume' : 'Pause'}
          >
            {status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
            <span className="text-xs">Esc</span>
          </button>
        )}
        </div>
      </div>

      {hud !== null && <div className="mb-3 min-h-8">{hud}</div>}

      {stage && <div className="mb-4">{stage}</div>}

      <div className="relative">
        {children}

        {overlays}
      </div>

      {input && <div className="mt-4">{input}</div>}
    </div>
  );
}

function GameOver({ summary, onStart, title }: { summary: GameSummary; onStart: () => void; title: string }) {
  const T = useText(TEXT);
  const { score, wpm, isNewBest } = summary;
  const getCardData = useCallback(
    () => ({
      headline: title,
      highlight: isNewBest ? T.newBest : undefined,
      main: { value: String(score), label: T.score },
      second: { value: String(Math.round(wpm)), label: T.wpm },
      chips: cardChips(),
      url: SITE_HOST,
    }),
    [title, score, wpm, isNewBest, T],
  );
  return (
    <div className="w-full max-w-lg text-center" data-testid="game-over" aria-live="polite">
      {summary.headline ? (
        <p className={`text-lg font-semibold ${summary.missed ? 'text-error' : 'text-main'}`}>{summary.headline}</p>
      ) : summary.isNewBest ? (
        <p className="text-lg font-semibold text-main">
          <span className="inline-flex items-center gap-2">
            <Icon name="party" size={24} motion="enter" />
            {T.newBest}!{summary.previousBest !== null && T.previous(summary.previousBest)}
          </span>
        </p>
      ) : (
        <p className="text-lg font-semibold text-main">{T.over}</p>
      )}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div>
          <div className="text-4xl font-bold tabular-nums text-main">{summary.score}</div>
          <div className="text-xs text-sub">{T.score}</div>
        </div>
        <div>
          <div className="text-4xl font-bold tabular-nums text-main">{Math.round(summary.wpm)}</div>
          <div className="text-xs text-sub">{T.wpm}</div>
        </div>
        <div>
          <div className="text-4xl font-bold tabular-nums text-main">{Math.round(summary.accuracy)}%</div>
          <div className="text-xs text-sub">{T.accuracy}</div>
        </div>
      </div>
      <dl className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm">
        {summary.details.map((d) => (
          <div key={d.label} className="flex gap-1">
            <dt className="text-sub">{d.label}:</dt>
            <dd className="font-medium text-text">{d.value}</dd>
          </div>
        ))}
        {!summary.isNewBest && summary.previousBest !== null && (
          <div className="flex gap-1">
            <dt className="text-sub">{T.best}</dt>
            <dd className="font-medium text-text">{summary.previousBest}</dd>
          </div>
        )}
      </dl>
      {summary.notice && (
        <p className="mt-3 font-medium text-main">
          <NoticeText notice={summary.notice} />
        </p>
      )}
      {summary.tip && (
        <p className="mt-3 text-sm text-text">
          <NoticeText notice={summary.tip} iconSize={18} />
        </p>
      )}
      {summary.extra}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onStart} className="btn-primary">
          {summary.againLabel ?? T.again} <kbd className="kbd">Enter</kbd>
        </button>
        <Link href="/games" className="btn-secondary">
          {T.other}
        </Link>
        {summary.score > 0 && <ShareImageButton getData={getCardData} fileName="typeamharic-game.png" />}
      </div>
    </div>
  );
}

/** A tip based on how the game went, aimed at real improvement. */
export function improvementTip(accuracy: number, wpm: number, locale: Locale = 'am'): string {
  const en = locale === 'en';
  if (accuracy < 85) return en ? 'Tip: slow down and type accurately. A mistake breaks your combo.' : 'ምክር: ቀስ ብለው በትክክል ይተይቡ። ስህተት ጥምርታዎን (combo) ያቋርጣል።';
  if (wpm < 15) return en ? 'Tip: rest your fingers on the home keys and try not to look at the keyboard.' : 'ምክር: ጣቶችዎን በቤት ቁልፎች ላይ ያኑሩ እና ቁልፍ ሰሌዳውን ሳያዩ ይሞክሩ።';
  if (wpm < 30) return en ? 'Tip: read the whole word first, then type it in one go.' : 'ምክር: ቃሉን ሙሉ በሙሉ አንብበው ከዚያ በአንድ ጊዜ ይተይቡት።';
  return en ? 'Tip: great work! Try a harder level.' : 'ምክር: በጣም ጥሩ! ከፍ ያለ የክብደት ደረጃ ይሞክሩ።';
}
