'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { TestResults } from './TestResults';
import { TypingArea, type TypingAreaHandle } from './TypingArea';
import { useTypingSession, type FinishDetails } from '@/hooks/useTypingSession';
import { isHumanResult, wordSpans } from '@/lib/typing/metrics';
import type { Language, TypingResult } from '@/lib/typing/types';
import type { Notice } from '@/components/ui/NoticeText';
import { KeyboardLink } from '@/components/keyboard/KeyboardLink';
import { useT } from '@/hooks/useT';
import { Scenery } from '@/components/scenery/Scenery';

export interface FinishOutcome {
  previousBest: number | null;
  notice?: Notice | string | null;
  actions?: React.ReactNode;
  /** The text came in faster than a person can type, so nothing was saved. */
  rejected?: boolean;
}

interface FixedTextTestProps {
  /** Show the theme's heritage scene behind the test (off when another one already shows it). */
  scenery?: boolean;
  createText: () => string;
  /** A new text is made whenever this changes. */
  configKey: string;
  language: Language;
  kindLabel: string;
  onFinish: (result: TypingResult, details: FinishDetails) => FinishOutcome;
  /** "Next" makes a new text; set false when there is only one text (the daily challenge). */
  allowNext?: boolean;
}

/** A typing test on one given text, with no time limit: used for practice and the daily challenge. */
export function FixedTextTest({ createText, configKey, language, kindLabel, onFinish, allowNext = true, scenery = true }: FixedTextTestProps) {
  const { t } = useT();
  const areaRef = useRef<TypingAreaHandle>(null);
  const [outcome, setOutcome] = useState<FinishOutcome>({ previousBest: null });

  const handleFinish = useCallback(
    (result: TypingResult, details: FinishDetails) =>
      // Bulk text (autocomplete, a script) is never saved, and never becomes the official daily result.
      setOutcome(isHumanResult(result) ? onFinish(result, details) : { previousBest: null, rejected: true }),
    [onFinish],
  );

  const session = useTypingSession({ createText, language, configKey, onFinish: handleFinish });
  const { retry, next } = session;

  const again = useCallback(() => {
    retry();
    requestAnimationFrame(() => areaRef.current?.focus());
  }, [retry]);
  const fresh = useCallback(() => {
    next();
    requestAnimationFrame(() => areaRef.current?.focus());
  }, [next]);

  // On the results screen, Tab moves on (or repeats when there is only one text) and Escape repeats.
  const finished = session.status === 'finished';
  useEffect(() => {
    if (!finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // An open dialog (such as the share preview) has the keyboard to itself.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        if (allowNext) fresh();
        else again();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        again();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, allowNext, fresh, again]);

  const scene = scenery && <Scenery progress={session.text ? session.input.length / session.text.length : 0} done={session.status === 'finished'} />;

  if (session.status === 'finished' && session.result) {
    return (
      <>
        {scene}
        <TestResults
        result={session.result}
        kindLabel={kindLabel}
        previousBest={outcome.previousBest}
        notice={outcome.notice}
        actions={outcome.actions}
        rejected={outcome.rejected}
        onRetry={again}
        onNext={allowNext ? fresh : undefined}
        />
      </>
    );
  }

  const total = wordSpans(session.text).length;
  const done = Math.min(total, session.input.split(' ').length - 1);

  return (
    <div>
      {scene}
      <div className="mb-3 flex h-8 items-end justify-between text-2xl font-medium tabular-nums text-main">
        <span className={session.status === 'running' ? '' : 'opacity-0'}>
          {done}/{total}
        </span>
        <span className={`live-speed text-base text-sub ${session.liveWpm > 0 ? '' : 'opacity-0'}`}>{Math.round(session.liveWpm)} WPM</span>
      </div>
      <TypingArea
        ref={areaRef}
        text={session.text}
        input={session.input}
        language={language}
        onInput={session.handleInput}
        onRestart={again}
        focusHint={t('test.focusHint')}
        autoFocus
      />
      <div className="mt-6 flex justify-center gap-2">
        <button type="button" onClick={again} className="config-button" aria-label="Restart">
          <RotateCcw size={18} />
        </button>
        {language === 'amharic' && <KeyboardLink />}
      </div>
    </div>
  );
}
