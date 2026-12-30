'use client';

import React, { useCallback, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { DIFFICULTY_LABELS, LANGUAGE_LABELS } from '@/lib/typing/labels';
import type { GameInfo } from '@/lib/games/registry';
import type { GameSettings } from '@/lib/storage';
import type { Difficulty, Language } from '@/lib/typing/types';
import type { PlayStatus } from '@/hooks/useWordGame';
import { Icon } from '@/components/icons/Icon';
import { NoticeText, type Notice } from '@/components/ui/NoticeText';
import { cardChips, ShareImageButton, SITE_HOST } from '@/components/share/ShareImageButton';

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
}

interface GameShellProps {
  game: GameInfo;
  settings: GameSettings;
  onSettingsChange: (settings: GameSettings) => void;
  status: PlayStatus;
  countdown: number;
  hud?: React.ReactNode;
  instructions: string[];
  summary: GameSummary | null;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  /** Races cannot pause: Escape and the button give up instead. */
  canPause?: boolean;
  children: React.ReactNode;
  input?: React.ReactNode;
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
  instructions,
  summary,
  onStart,
  onPause,
  onResume,
  canPause = true,
  children,
  input,
}: GameShellProps) {
  // Escape pauses and resumes; Enter starts from the start and end screens.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // An open dialog (such as the share preview) has the keyboard to itself.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === 'Escape') {
        if (status === 'playing' || status === 'countdown') onPause();
        else if (status === 'paused') onResume();
      } else if (e.key === 'Enter' && (status === 'ready' || status === 'over')) {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a')) return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, onPause, onResume, onStart]);

  const idle = status === 'ready' || status === 'over';

  return (
    <div className="page page-gutter">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/games" className="config-button flex items-center p-2" aria-label="All games" title="ሁሉም ጨዋታዎች">
            <ArrowLeft size={18} />
          </Link>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-main/12 text-main" aria-hidden="true">
            <Icon name={game.icon} size={22} motion="enter" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold leading-tight text-text sm:text-2xl">{game.title}</h1>
            <p className="text-xs text-sub">{game.englishTitle}</p>
          </div>
        </div>
        {idle ? (
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-sub-alt/55 px-2 py-1.5 text-sm">
            <OptionGroup
              label="Difficulty"
              options={DIFFICULTIES}
              value={settings.difficulty}
              onChange={(difficulty) => onSettingsChange({ ...settings, difficulty })}
              format={(d) => DIFFICULTY_LABELS[d]}
            />
            <span className="mx-1 h-5 w-px bg-sub/25" aria-hidden="true" />
            <OptionGroup
              label="Language"
              options={LANGUAGES}
              value={settings.language}
              onChange={(language) => onSettingsChange({ ...settings, language })}
              format={(l) => LANGUAGE_LABELS[l]}
            />
          </div>
        ) : !canPause ? (
          <button type="button" onClick={onPause} className="config-button flex items-center gap-1">
            ተወው <span className="text-xs">Esc</span>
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

      <div className="mb-3 min-h-8">{hud}</div>

      <div className="relative">
        {children}

        {status !== 'playing' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-bg/80 p-4 backdrop-blur-sm">
            {status === 'ready' && (
              <div className="max-w-md text-center" data-testid="game-ready">
                <p className="text-text">{game.description}</p>
                <ul className="mt-4 space-y-1 text-left text-sm text-sub">
                  {instructions.map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                </ul>
                <button type="button" onClick={onStart} className="btn-primary mt-6">
                  ጀምር <kbd className="kbd">Enter</kbd>
                </button>
              </div>
            )}
            {status === 'countdown' && (
              <div className="text-7xl font-bold text-main tabular-nums" aria-live="assertive">
                {countdown > 0 ? countdown : 'ጀምር!'}
              </div>
            )}
            {status === 'paused' && (
              <div className="text-center">
                <p className="text-2xl font-semibold text-main">ቆሟል</p>
                <button type="button" onClick={onResume} className="btn-primary mt-4">
                  ቀጥል <kbd className="kbd">Esc</kbd>
                </button>
              </div>
            )}
            {status === 'over' && summary && <GameOver summary={summary} onStart={onStart} title={game.title} />}
          </div>
        )}
      </div>

      {input && <div className="mt-4">{input}</div>}
    </div>
  );
}

function GameOver({ summary, onStart, title }: { summary: GameSummary; onStart: () => void; title: string }) {
  const { score, wpm, isNewBest } = summary;
  const getCardData = useCallback(
    () => ({
      headline: title,
      highlight: isNewBest ? 'አዲስ ምርጥ ውጤት' : undefined,
      main: { value: String(score), label: 'ነጥብ' },
      second: { value: String(Math.round(wpm)), label: 'ቃላት በደቂቃ' },
      chips: cardChips(),
      url: SITE_HOST,
    }),
    [title, score, wpm, isNewBest],
  );
  return (
    <div className="w-full max-w-lg text-center" data-testid="game-over" aria-live="polite">
      {summary.isNewBest ? (
        <p className="text-lg font-semibold text-main">
          <span className="inline-flex items-center gap-2">
            <Icon name="party" size={24} motion="enter" />
            አዲስ ምርጥ ውጤት!{summary.previousBest !== null && ` (የበፊቱ ${summary.previousBest})`}
          </span>
        </p>
      ) : (
        <p className="text-lg font-semibold text-main">ጨዋታው አልቋል</p>
      )}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div>
          <div className="text-4xl font-bold tabular-nums text-main">{summary.score}</div>
          <div className="text-xs text-sub">ነጥብ</div>
        </div>
        <div>
          <div className="text-4xl font-bold tabular-nums text-main">{Math.round(summary.wpm)}</div>
          <div className="text-xs text-sub">ቃላት በደቂቃ</div>
        </div>
        <div>
          <div className="text-4xl font-bold tabular-nums text-main">{Math.round(summary.accuracy)}%</div>
          <div className="text-xs text-sub">ትክክለኛነት</div>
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
            <dt className="text-sub">ምርጥ:</dt>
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
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onStart} className="btn-primary">
          እንደገና ተጫወት <kbd className="kbd">Enter</kbd>
        </button>
        <Link href="/games" className="btn-secondary">
          ሌላ ጨዋታ
        </Link>
        {summary.score > 0 && <ShareImageButton getData={getCardData} fileName="typeamharic-game.png" />}
      </div>
    </div>
  );
}

/** A tip based on how the game went, aimed at real improvement. */
export function improvementTip(accuracy: number, wpm: number): string {
  if (accuracy < 85) return 'ምክር: ቀስ ብለው በትክክል ይተይቡ። ስህተት ጥምርታዎን (combo) ያቋርጣል።';
  if (wpm < 15) return 'ምክር: ጣቶችዎን በቤት ቁልፎች ላይ ያኑሩ እና ቁልፍ ሰሌዳውን ሳያዩ ይሞክሩ።';
  if (wpm < 30) return 'ምክር: ቃሉን ሙሉ በሙሉ አንብበው ከዚያ በአንድ ጊዜ ይተይቡት።';
  return 'ምክር: በጣም ጥሩ! ከፍ ያለ የክብደት ደረጃ ይሞክሩ።';
}
