'use client';

import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { SpeedChart } from './SpeedChart';
import { difficultyLabel, languageLabel, modeLabel } from '@/lib/typing/labels';
import { useT } from '@/hooks/useT';
import { translate, type Locale, type MessageKey } from '@/lib/i18n/messages';
import type { TestSettings, TypingResult } from '@/lib/typing/types';
import { Icon } from '@/components/icons/Icon';
import { NoticeText, type Notice } from '@/components/ui/NoticeText';
import { cardChips, ShareImageButton, SITE_HOST } from '@/components/share/ShareImageButton';
import { TOPICS, topicApplies } from '@/lib/topics/texts';

export function settingsLabel(settings: TestSettings, locale: Locale = 'am'): string {
  const topic = TOPICS.find((t) => t.id === settings.topic);
  return [
    modeLabel(locale, settings.mode),
    settings.mode === 'time' ? `${settings.duration}${locale === 'en' ? 's' : 'ሰ'}` : settings.mode === 'words' ? `${settings.wordCount}` : null,
    topicApplies(settings.language, settings.mode) && settings.topic && settings.topic !== 'general'
      ? locale === 'en'
        ? topic?.english
        : topic?.label
      : settings.mode !== 'zen'
        ? difficultyLabel(locale, settings.difficulty)
        : null,
    settings.mode === 'words' && settings.punctuation ? translate(locale, 'config.punctuation') : null,
    settings.mode === 'words' && settings.numbers ? translate(locale, 'config.numbers') : null,
    languageLabel(settings.language, locale),
  ]
    .filter(Boolean)
    .join(' · ');
}

interface TestResultsProps {
  result: TypingResult;
  /** What kind of test this was, e.g. "ጊዜ · 30ሰ · መካከለኛ · አማርኛ". */
  kindLabel: string;
  /** Extra good news to show, such as a streak that grew. */
  notice?: Notice | string | null;
  /** Extra buttons, such as Share. */
  actions?: React.ReactNode;
  /** A line under the test type, such as today's rank on the shared board. */
  footer?: React.ReactNode;
  /** Best WPM for this kind of test before this one, if any. */
  previousBest: number | null;
  /** True when the text came in faster than a person can type, so nothing was saved. */
  rejected?: boolean;
  onRetry: () => void;
  /** Leave out when there is no other text to move on to (the daily challenge). */
  onNext?: () => void;
}

function Stat({ label, value, hint, big = false }: { label: string; value: React.ReactNode; hint?: string; big?: boolean }) {
  if (big) {
    return (
      <div className="flex flex-col gap-1.5" title={hint}>
        <div className="text-sm text-sub">{label}</div>
        <div className="text-5xl font-semibold leading-none text-main tabular-nums sm:text-6xl">{value}</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-sub-alt/45 px-3 py-2.5" title={hint}>
      <div className="text-xs text-sub">{label}</div>
      <div className="text-xl font-semibold leading-none text-text tabular-nums">{value}</div>
    </div>
  );
}

export function performanceMessage(wpm: number, accuracy: number, locale: Locale = 'am'): string {
  const key: MessageKey =
    accuracy < 80
      ? 'results.msg.accuracy'
      : wpm < 20
        ? 'results.msg.start'
        : wpm < 40
          ? 'results.msg.growing'
          : wpm < 60
            ? 'results.msg.good'
            : wpm < 80
              ? 'results.msg.great'
              : 'results.msg.expert';
  return translate(locale, key);
}

export function TestResults({ result, kindLabel, notice, actions, footer, previousBest, rejected = false, onRetry, onNext }: TestResultsProps) {
  const wpm = Math.round(result.wpm);
  const { t, locale } = useT();
  const isNewBest = !rejected && previousBest !== null && wpm > previousBest;
  const accuracyText = `${Math.round(result.accuracy)}%`;
  const getCardData = useCallback(
    () => ({
      headline: kindLabel,
      highlight: isNewBest ? 'አዲስ የግል ክብረ ወሰን' : undefined,
      main: { value: String(wpm), label: 'ቃላት በደቂቃ' },
      second: { value: accuracyText, label: 'ትክክለኛነት' },
      chips: cardChips(),
      url: SITE_HOST,
    }),
    [kindLabel, isNewBest, wpm, accuracyText],
  );
  const isFirst = previousBest === null;
  const seconds = Math.round(result.elapsedMs / 1000);
  const testKind = kindLabel;

  return (
    <motion.section
      className="mx-auto w-full max-w-4xl"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-live="polite"
      data-testid="test-results"
    >
      {rejected && (
        <p className="mb-6 text-center text-sm text-error" role="alert">
          {t('results.rejected')}
        </p>
      )}
      {isNewBest && (
        <motion.p
          className="mb-6 text-center text-lg font-medium text-main"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="party" size={24} motion="enter" />
            {t('results.newBest', { from: previousBest ?? 0, to: wpm })}
          </span>
        </motion.p>
      )}

      {notice && !isNewBest && (
        <p className="mb-6 text-center text-lg font-medium text-main">
          <NoticeText notice={notice} />
        </p>
      )}
      {notice && isNewBest && (
        <p className="-mt-4 mb-6 text-center text-sm text-main">
          <NoticeText notice={notice} iconSize={16} />
        </p>
      )}

      <div className="grid grid-cols-2 items-end gap-6 md:grid-cols-[auto_auto_1fr] md:gap-10">
        <Stat big label={t('results.wpm')} value={wpm} hint={result.wpm.toFixed(2)} />
        <Stat big label={t('results.accuracy')} value={`${Math.round(result.accuracy)}%`} hint={`${result.accuracy.toFixed(2)}%`} />
        <div className="col-span-2 md:col-span-1">
          <SpeedChart samples={result.samples} label={`Speed over ${seconds} seconds`} />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label={t('results.raw')} value={Math.round(result.rawWpm)} hint="Raw WPM: everything typed, mistakes included" />
        <Stat label={t('results.cpm')} value={Math.round(result.cpm)} hint="Correct characters per minute" />
        <Stat label={t('results.consistency')} value={`${Math.round(result.consistency)}%`} hint="Consistency: how steady your speed was" />
        <Stat label={t('results.chars')} value={`${result.correctChars}/${result.incorrectChars}`} hint="Correct and incorrect characters left at the end" />
        <Stat label={t('results.fixed')} value={Math.max(0, result.mistakes - result.incorrectChars)} hint="Mistakes you went back and fixed" />
        <Stat label={t('results.time')} value={`${seconds}${locale === 'en' ? 's' : 'ሰ'}`} />
      </div>

      <p className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-sub">
        <span className="rounded-full bg-sub-alt/60 px-3 py-1 text-text">{testKind}</span>
        {!isFirst && !isNewBest && previousBest !== null && <span>{t('results.best', { n: previousBest })}</span>}
      </p>
      {!rejected && <p className="mt-2 text-center text-sm text-text">{performanceMessage(wpm, result.accuracy, locale)}</p>}
      {!rejected && footer}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {onNext ? (
          <>
            <button type="button" onClick={onNext} className="btn-primary" autoFocus>
              {t('results.next')}
            </button>
            <button type="button" onClick={onRetry} className="btn-secondary">
              {t('results.again')}
            </button>
          </>
        ) : (
          <button type="button" onClick={onRetry} className="btn-primary" autoFocus>
            {t('results.again')}
          </button>
        )}
        {actions}
        {!rejected && <ShareImageButton getData={getCardData} />}
      </div>
      <p className="mt-4 text-center text-xs text-sub">
        {onNext ? (
          <>
            <kbd className="kbd">Tab</kbd> {t('results.keysNext')} · <kbd className="kbd">Esc</kbd> {t('results.keysAgain')}
          </>
        ) : (
          <>
            <kbd className="kbd">Tab</kbd> {t('test.or')} <kbd className="kbd">Esc</kbd> {t('results.keysAgain')}
          </>
        )}
      </p>
    </motion.section>
  );
}
