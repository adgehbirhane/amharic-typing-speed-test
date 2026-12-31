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
import { PageHeader } from '@/components/layout/PageHeader';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    families: 'የፊደል ቤተሰቦች',
    unlocked: (a: number, b: number) => `${a}/${b} ተከፍተዋል`,
    noData: 'ገና በቂ መረጃ የለም',
    right: (n: number) => `${n}% ትክክል`,
    locked: 'ገና አልተከፈተም',
    focus: 'በዚህ ዙር የሚለማመዱት:',
    newLetters: (l: string) => `አዲስ ፊደላት ተከፈቱ: ${l}`,
    needAcc: (t: number, n: number) => `ትክክለኛነት ${t}% (አሁን ${n}%)`,
    needSpeed: (t: number, n: number) => `ፍጥነት ${t} ፊደል በደቂቃ (አሁን ${n})`,
    and: ' እና ',
    toUnlock: (needs: string) => `ቀጣዩን ቤተሰብ ለመክፈት: ${needs}።`,
    allDone: 'ሁሉንም የፊደል ቤተሰቦች ከፍተዋል!',
    title: 'የፊደል ትምህርት',
    subtitle: (n: number) => `በጥቂት ፊደላት ይጀምሩ። በ${n}% ትክክለኛነት እና በመረጡት ፍጥነት ሲተይቡ ቀጣዩ የፊደል ቤተሰብ ይከፈታል። እያንዳንዱ ዙር አዲሱን ወይም ደካማውን ቤተሰብ ያለማምዳል።`,
    target: 'የፍጥነት ግብ (ፊደል በደቂቃ)',
    kind: (a: number, b: number) => `የፊደል ትምህርት · ${a}/${b} ቤተሰቦች`,
  },
  {
    families: 'Letter families',
    unlocked: (a: number, b: number) => `${a}/${b} unlocked`,
    noData: 'Not enough data yet',
    right: (n: number) => `${n}% right`,
    locked: 'Not unlocked yet',
    focus: 'This round you practise:',
    newLetters: (l: string) => `New letters unlocked: ${l}`,
    needAcc: (t: number, n: number) => `${t}% accuracy (now ${n}%)`,
    needSpeed: (t: number, n: number) => `${t} letters per minute (now ${n})`,
    and: ' and ',
    toUnlock: (needs: string) => `To unlock the next family: ${needs}.`,
    allDone: 'You have unlocked every letter family!',
    title: 'Letter lessons',
    subtitle: (n: number) => `Start with a few letters. Type at ${n}% accuracy and your chosen speed to unlock the next letter family. Each round practises the newest or weakest family.`,
    target: 'Speed goal (letters per minute)',
    kind: (a: number, b: number) => `Letter lesson · ${a}/${b} families`,
  },
);


function Ladder({ state, focus, stats }: { state: LessonState; focus: number; stats: Map<number, FamilyStat> }) {
  const T = useText(TEXT);
  return (
    <div className="panel">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-semibold text-main">{T.families}</h2>
        <span className="text-sm text-sub tabular-nums">
          {T.unlocked(state.unlocked, LADDER.length)}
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
              title={open ? (acc === null ? T.noData : T.right(Math.round(acc))) : T.locked}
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
  const T = useText(TEXT);
  return (
    <div className="panel">
      <h2 className="mb-2 flex items-center gap-2 font-semibold text-main">
        <Icon name="target" size={18} motion="enter loop" /> {T.focus} {familyLetter(family)}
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
  const T = useText(TEXT);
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
        notice: { icon: 'star', text: T.newLetters(familyForms(outcome.unlockedFamily).join(' ')) },
      };
    }
    if (outcome.missing) {
      const needs = [
        outcome.missing.accuracy ? T.needAcc(UNLOCK_ACCURACY, Math.round(result.accuracy)) : null,
        outcome.missing.speed ? T.needSpeed(current.targetCpm, Math.round(result.cpm)) : null,
      ]
        .filter(Boolean)
        .join(T.and);
      const missingText = T.toUnlock(needs);
      return {
        previousBest,
        notice: { icon: streakNotice?.icon ?? 'target', text: streakNotice ? `${missingText} ${streakNotice.text}` : missingText },
      };
    }
    return { previousBest, notice: streakNotice ?? { icon: 'trophy', text: T.allDone } };
  }, [T]);

  if (!state) return null;

  return (
    <div className="page page-gutter space-y-5">
      <div>
        <PageHeader
          icon="trend"
          title={T.title}
          subtitle={T.subtitle(UNLOCK_ACCURACY)}
        />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-sub">{T.target}</span>
          <div className="rounded-xl bg-sub-alt/50 px-1 py-0.5"><OptionGroup label="Target letters per minute" options={TARGET_CPM_OPTIONS} value={state.targetCpm} onChange={setTarget} /></div>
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
        kindLabel={T.kind(state.unlocked, LADDER.length)}
        onFinish={onFinish}
      />
    </div>
  );
}
