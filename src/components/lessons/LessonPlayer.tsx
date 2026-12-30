'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FixedTextTest, type FinishOutcome } from '@/components/typing/FixedTextTest';
import { KeyHint } from '@/components/typing/KeyHint';
import { Icon } from '@/components/icons/Icon';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { recordPractice } from '@/lib/progress';
import { addHistory, getCharStats, personalBest } from '@/lib/storage';
import {
  familyForms,
  familyLetter,
  familyStats,
  finishRound,
  focusFamily,
  getLessonState,
  LADDER,
  lessonText,
  saveLessonState,
  TARGET_CPM_OPTIONS,
  UNLOCK_ACCURACY,
  type FamilyStat,
  type LessonState,
  type TargetCpm,
} from '@/lib/lessons';
import type { FinishDetails } from '@/hooks/useTypingSession';
import type { TypingResult } from '@/lib/typing/types';

function Ladder({ state, focus, stats }: { state: LessonState; focus: number; stats: Map<number, FamilyStat> }) {
  return (
    <div className="rounded-xl bg-sub-alt/40 p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-semibold text-main">የፊደል ቤተሰቦች</h2>
        <span className="text-sm text-sub tabular-nums">
          {state.unlocked}/{LADDER.length} ተከፍተዋል
        </span>
      </div>
      <ol className="grid grid-cols-8 gap-1.5 sm:grid-cols-11" aria-label="Letter families">
        {LADDER.map((family, i) => {
          const open = i < state.unlocked;
          const s = stats.get(family);
          const acc = s?.accuracy ?? null;
          const isFocus = family === focus;
          return (
            <li
              key={family}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-xl ${
                open ? 'bg-bg/60 text-text' : 'bg-bg/20 text-sub/40'
              } ${isFocus ? 'ring-2 ring-main' : ''}`}
              title={open ? (acc === null ? 'ገና በቂ መረጃ የለም' : `${Math.round(acc)}% ትክክል`) : 'ገና አልተከፈተም'}
              aria-label={`${familyLetter(family)} ${open ? (isFocus ? 'focus' : 'open') : 'locked'}`}
            >
              {familyLetter(family)}
              {open && acc !== null && (
                <span className="absolute inset-x-1.5 bottom-1 h-1 overflow-hidden rounded-full bg-sub-alt">
                  <span
                    className={`block h-full ${acc >= UNLOCK_ACCURACY ? 'bg-success' : acc >= 85 ? 'bg-main' : 'bg-error'}`}
                    style={{ width: `${Math.max(8, acc)}%` }}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function FocusCard({ family }: { family: number }) {
  return (
    <div className="rounded-xl bg-sub-alt/40 p-4">
      <h2 className="mb-2 flex items-center gap-2 font-semibold text-main">
        <Icon name="target" size={18} motion="enter loop" /> በዚህ ዙር የሚለማመዱት: {familyLetter(family)}
      </h2>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {familyForms(family).map((ch) => (
          <KeyHint key={ch} char={ch} />
        ))}
      </div>
    </div>
  );
}

export function LessonPlayer() {
  const [state, setState] = useState<LessonState | null>(null);

  useEffect(() => {
    setState(getLessonState());
  }, []);

  // Re-read the letter stats whenever a round changes the state.
  const stats = useMemo(() => (state ? familyStats(getCharStats('amharic')) : new Map<number, FamilyStat>()), [state]);
  const focus = state ? focusFamily(state, stats) : LADDER[0];

  // Always build from the saved state, so "next" uses the families unlocked by the last round.
  const createText = useCallback(() => {
    const saved = getLessonState();
    return lessonText(saved, focusFamily(saved, familyStats(getCharStats('amharic'))));
  }, []);

  const setTarget = (targetCpm: TargetCpm) => {
    const next = { ...getLessonState(), targetCpm };
    saveLessonState(next);
    setState(next);
  };

  const onFinish = useCallback((result: TypingResult, details: FinishDetails): FinishOutcome => {
    const kind = { mode: 'lesson' as const, language: 'amharic' as const, length: undefined };
    const previousBest = personalBest(kind);
    const streakNotice = recordPractice(result.elapsedMs / 1000, { language: 'amharic', ...details });
    if (result.correctChars > 0) {
      addHistory({ ...kind, wpm: Math.round(result.wpm), accuracy: Math.round(result.accuracy), cpm: Math.round(result.cpm), elapsedMs: result.elapsedMs });
    }
    const current = getLessonState();
    const outcome = finishRound(current, { cpm: result.cpm, accuracy: result.accuracy });
    saveLessonState(outcome.state);
    setState(outcome.state);

    if (outcome.unlockedFamily !== null) {
      return {
        previousBest,
        notice: { icon: 'star', text: `አዲስ ፊደላት ተከፈቱ: ${familyForms(outcome.unlockedFamily).join(' ')}` },
      };
    }
    if (outcome.missing) {
      const needs = [
        outcome.missing.accuracy ? `ትክክለኛነት ${UNLOCK_ACCURACY}% (አሁን ${Math.round(result.accuracy)}%)` : null,
        outcome.missing.speed ? `ፍጥነት ${current.targetCpm} ፊደል በደቂቃ (አሁን ${Math.round(result.cpm)})` : null,
      ]
        .filter(Boolean)
        .join(' እና ');
      const missingText = `ቀጣዩን ቤተሰብ ለመክፈት: ${needs}።`;
      return {
        previousBest,
        notice: { icon: streakNotice?.icon ?? 'target', text: streakNotice ? `${missingText} ${streakNotice.text}` : missingText },
      };
    }
    return { previousBest, notice: streakNotice ?? { icon: 'trophy', text: 'ሁሉንም የፊደል ቤተሰቦች ከፍተዋል!' } };
  }, []);

  if (!state) return null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 pb-10 pt-4 sm:px-8 sm:pt-8">
      <div className="text-center">
        <h1 className="icon-trigger inline-flex items-center gap-2 text-2xl font-semibold text-main">
          <Icon name="trend" size={26} motion="enter hover" /> የፊደል ትምህርት
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-sub">
          በጥቂት ፊደላት ይጀምሩ። በ{UNLOCK_ACCURACY}% ትክክለኛነት እና በመረጡት ፍጥነት ሲተይቡ ቀጣዩ የፊደል ቤተሰብ ይከፈታል። እያንዳንዱ ዙር አዲሱን ወይም ደካማውን ቤተሰብ ያለማምዳል።
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-sub">የፍጥነት ግብ (ፊደል በደቂቃ):</span>
          <OptionGroup label="Target letters per minute" options={TARGET_CPM_OPTIONS} value={state.targetCpm} onChange={setTarget} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Ladder state={state} focus={focus} stats={stats} />
        <FocusCard family={focus} />
      </div>

      <FixedTextTest
        createText={createText}
        configKey="lesson"
        language="amharic"
        kindLabel={`የፊደል ትምህርት · ${state.unlocked}/${LADDER.length} ቤተሰቦች`}
        onFinish={onFinish}
      />
    </div>
  );
}
