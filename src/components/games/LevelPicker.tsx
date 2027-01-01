'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    level: (n: number) => `ደረጃ ${n}`,
    label: 'ደረጃ',
    prev: 'ያለፈው ደረጃ',
    next: 'ቀጣዩ ደረጃ',
    locked: (n: number) => `ደረጃ ${n}ን ለመክፈት ደረጃ ${n - 1}ን ያሸንፉ`,
    best: (n: number) => `ምርጥ ${n}`,
  },
  {
    level: (n: number) => `Level ${n}`,
    label: 'Level',
    prev: 'Previous level',
    next: 'Next level',
    locked: (n: number) => `Clear level ${n - 1} to open level ${n}`,
    best: (n: number) => `best ${n}`,
  },
);

/** Lines every levelled game shares. */
export const LEVEL_TEXT = defineText(
  {
    level: (n: number) => `ደረጃ ${n}`,
    goal: (n: number, goal: string) => `ደረጃ ${n}፦ ${goal}`,
    goalLabel: 'ግብ',
    cleared: (n: number) => `ደረጃ ${n}ን አሸነፉ!`,
    notCleared: (n: number) => `ደረጃ ${n} አልተሳካም`,
    opened: (n: number) => `ደረጃ ${n} ተከፍቷል፤ ከዚህኛው ይከብዳል።`,
    nextLevel: 'ቀጣዩ ደረጃ',
    tryAgain: 'እንደገና ይሞክሩ',
  },
  {
    level: (n: number) => `Level ${n}`,
    goal: (n: number, goal: string) => `Level ${n}: ${goal}`,
    goalLabel: 'Goal',
    cleared: (n: number) => `Level ${n} cleared!`,
    notCleared: (n: number) => `Level ${n} not cleared`,
    opened: (n: number) => `Level ${n} is open, and it is a little harder.`,
    nextLevel: 'Next level',
    tryAgain: 'Try again',
  },
);

/**
 * Moves between a game's levels: any level already open can be replayed, and the next one opens
 * once the current top level is cleared. Arrow keys move too when it has focus.
 */
export function LevelPicker({
  level,
  unlocked,
  onChange,
  disabled = false,
  best,
  note,
}: {
  level: number;
  unlocked: number;
  onChange: (level: number) => void;
  disabled?: boolean;
  /** Best score at this level, if any. */
  best?: number;
  /** What this level asks for, in a few words. */
  note?: string;
}) {
  const T = useText(TEXT);
  const canPrev = level > 1 && !disabled;
  const canNext = level < unlocked && !disabled;
  return (
    <div className="flex items-center gap-2 text-sm" data-testid="level-picker">
      <div
        role="group"
        aria-label={T.label}
        className="flex items-center rounded-xl bg-sub-alt/55 p-0.5"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' && canPrev) onChange(level - 1);
          if (e.key === 'ArrowRight' && canNext) onChange(level + 1);
        }}
      >
        <button type="button" className="config-button p-1.5" aria-label={T.prev} disabled={!canPrev} onClick={() => onChange(level - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span className="min-w-[4.5rem] px-1 text-center font-semibold tabular-nums text-text" aria-live="polite" data-testid="level-current">
          {T.level(level)}
        </span>
        <button
          type="button"
          className="config-button p-1.5"
          aria-label={T.next}
          title={level >= unlocked ? T.locked(level + 1) : undefined}
          disabled={!canNext}
          onClick={() => onChange(level + 1)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      {(note || best) && (
        <span className="hidden text-xs text-sub md:inline">
          {note}
          {note && best ? ' · ' : ''}
          {best ? T.best(best) : ''}
        </span>
      )}
    </div>
  );
}
