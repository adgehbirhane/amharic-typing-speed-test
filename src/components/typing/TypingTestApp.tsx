'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { TestConfig } from './TestConfig';
import { settingsLabel, TestResults } from './TestResults';
import { TypingArea, type TypingAreaHandle } from './TypingArea';
import { useTypingSession, type FinishDetails } from '@/hooks/useTypingSession';
import { recordPractice } from '@/lib/progress';
import { HabitStrip } from '@/components/progress/HabitStrip';
import { WelcomeCard } from '@/components/onboarding/WelcomeCard';
import { addHistory, getSavedSettings, personalBest, saveSettings } from '@/lib/storage';
import { isHumanResult, wordSpans } from '@/lib/typing/metrics';
import { continuationText, generateText } from '@/lib/typing/text';
import { isTopicId, topicApplies, topicText } from '@/lib/topics/texts';
import {
  TIME_OPTIONS,
  WORD_OPTIONS,
  type HistoryEntry,
  type TestSettings,
  type TypingResult,
} from '@/lib/typing/types';
import type { Notice } from '@/components/ui/NoticeText';
import { KeyboardLink } from '@/components/keyboard/KeyboardLink';
import { RankLine } from '@/components/leaderboard/RankLine';
import { rankedScore } from '@/lib/speedLeaderboard';

export const DEFAULT_SETTINGS: TestSettings = {
  mode: 'time',
  duration: 30,
  wordCount: 25,
  difficulty: 'medium',
  language: 'amharic',
  topic: 'general',
  punctuation: false,
  numbers: false,
};

/** Accept saved settings only when every value is still a valid option. */
function sanitizeSettings(saved: Partial<TestSettings>): TestSettings {
  const s = { ...DEFAULT_SETTINGS, ...saved };
  return {
    mode: ['time', 'words', 'quote', 'zen'].includes(s.mode) ? s.mode : DEFAULT_SETTINGS.mode,
    duration: (TIME_OPTIONS as readonly number[]).includes(s.duration) ? s.duration : DEFAULT_SETTINGS.duration,
    wordCount: (WORD_OPTIONS as readonly number[]).includes(s.wordCount) ? s.wordCount : DEFAULT_SETTINGS.wordCount,
    difficulty: ['easy', 'medium', 'hard'].includes(s.difficulty) ? s.difficulty : DEFAULT_SETTINGS.difficulty,
    language: ['amharic', 'english'].includes(s.language) ? s.language : DEFAULT_SETTINGS.language,
    topic: isTopicId(s.topic) ? s.topic : 'general',
    punctuation: s.punctuation === true,
    numbers: s.numbers === true,
  };
}

function testLength(settings: TestSettings): number | undefined {
  if (settings.mode === 'time') return settings.duration;
  if (settings.mode === 'words') return settings.wordCount;
  return undefined;
}

export function TypingTestApp() {
  const [settings, setSettings] = useState<TestSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [previousBest, setPreviousBest] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [rejected, setRejected] = useState(false);
  const areaRef = useRef<TypingAreaHandle>(null);

  useEffect(() => {
    setSettings(sanitizeSettings(getSavedSettings()));
    setLoaded(true);
  }, []);

  const changeSettings = useCallback((next: TestSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const topic = settings.topic && settings.topic !== 'general' && topicApplies(settings.language, settings.mode) ? settings.topic : null;
  const createText = useCallback(
    () =>
      topic
        ? topicText(topic, settings.mode === 'time' ? 3 : 1)
        : generateText(settings.mode, settings.language, settings.difficulty, settings.wordCount, Math.random, {
            punctuation: settings.punctuation,
            numbers: settings.numbers,
          }),
    [topic, settings.mode, settings.language, settings.difficulty, settings.wordCount, settings.punctuation, settings.numbers],
  );
  const extendText = useCallback(
    (last: string) => (topic ? topicText(topic, 2, Math.random, last) : continuationText(settings.language, settings.difficulty, last)),
    [topic, settings.language, settings.difficulty],
  );

  const handleFinish = useCallback(
    (result: TypingResult, details: FinishDetails) => {
      const human = isHumanResult(result);
      setRejected(!human);
      // Text that arrived in bulk is not practice: it leaves streaks and letter stats alone.
      setNotice(
        human
          ? recordPractice(result.elapsedMs / 1000, {
              language: settings.language,
              text: details.text,
              input: details.input,
              mistakePositions: details.mistakePositions,
              charTimes: details.charTimes,
            })
          : null,
      );
      const kind: Pick<HistoryEntry, 'mode' | 'length' | 'language'> = {
        mode: settings.mode,
        length: testLength(settings),
        language: settings.language,
      };
      setPreviousBest(personalBest(kind));
      // Keep only real tests: something typed correctly, at a speed a person can type.
      if (result.correctChars === 0 || !human) return;
      addHistory({
        ...kind,
        wpm: Math.round(result.wpm),
        rawWpm: Math.round(result.rawWpm),
        cpm: Math.round(result.cpm),
        accuracy: Math.round(result.accuracy * 10) / 10,
        consistency: Math.round(result.consistency),
        difficulty: settings.difficulty,
        elapsedMs: result.elapsedMs,
      });
    },
    [settings],
  );

  const configKey = loaded ? JSON.stringify(settings) : 'loading';
  const session = useTypingSession({
    createText,
    extendText: settings.mode === 'time' ? extendText : undefined,
    durationMs: settings.mode === 'time' ? settings.duration * 1000 : undefined,
    language: settings.language,
    configKey,
    onFinish: handleFinish,
  });

  const { status, retry, next } = session;

  const focusArea = useCallback(() => {
    // Wait for the input to be enabled again after a restart.
    requestAnimationFrame(() => areaRef.current?.focus());
  }, []);

  const restartSame = useCallback(() => {
    retry();
    focusArea();
  }, [retry, focusArea]);

  const restartNew = useCallback(() => {
    next();
    focusArea();
  }, [next, focusArea]);

  // Focus the passage when the page opens and whenever settings change.
  useEffect(() => {
    if (loaded) focusArea();
  }, [loaded, configKey, focusArea]);

  // Keyboard: any printable key focuses the passage; on the results screen Tab
  // starts the next test and Escape repeats this one.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // An open dialog (such as the share preview) has the keyboard to itself.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const target = e.target as HTMLElement | null;
      const inField = target?.closest('input, textarea, select, [contenteditable="true"]');
      if (status === 'finished') {
        if (e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          restartNew();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          restartSame();
        }
        return;
      }
      if (inField || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 && e.key !== ' ' && !target?.closest('button, a')) {
        areaRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, restartNew, restartSame]);

  const counter = useMemo(() => {
    if (settings.mode === 'time') {
      const left = Math.max(0, settings.duration - Math.floor(session.elapsedMs / 1000));
      return String(left);
    }
    const total = wordSpans(session.text).length;
    // Words finished so far: one per space typed.
    const done = session.input.split(' ').length - 1;
    return `${Math.min(done, total)}/${total}`;
  }, [settings.mode, settings.duration, session.elapsedMs, session.text, session.input]);

  const running = status === 'running';

  return (
    <div className="page page-gutter flex flex-col">
      <div className={`transition-opacity duration-200 ${running ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        {status !== 'finished' && (
          <>
            <TestConfig settings={settings} onChange={changeSettings} />
            <WelcomeCard />
            <HabitStrip />
          </>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {status !== 'finished' ? (
          <motion.div
            key="test"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="mt-10 sm:mt-16"
          >
            <div className="mb-3 flex h-8 items-end justify-between text-2xl font-medium tabular-nums text-main">
              <span data-testid="test-counter" className={running ? 'opacity-100' : 'opacity-0'}>
                {counter}
              </span>
              <span className={`text-base text-sub ${running && session.liveWpm > 0 ? 'opacity-100' : 'opacity-0'}`}>
                {Math.round(session.liveWpm)} WPM
              </span>
            </div>

            <TypingArea
              ref={areaRef}
              text={session.text}
              input={session.input}
              language={settings.language}
              onInput={session.handleInput}
              onRestart={restartNew}
              focusHint="ለመጀመር እዚህ ይጫኑ ወይም መተየብ ይጀምሩ"
              autoFocus
            />

            <div className="mt-8 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={restartNew}
                  className="config-button flex items-center gap-2"
                  aria-label="Restart test"
                  title="Restart (Tab)"
                >
                  <RotateCcw size={18} />
                </button>
                {settings.language === 'amharic' && <KeyboardLink />}
              </div>
              {settings.mode === 'zen' && running && (
                <button type="button" onClick={session.finish} className="btn-secondary text-sm">
                  ጨርስ
                </button>
              )}
              <p className="text-center text-xs text-sub">
                <kbd className="kbd">Tab</kbd> ወይም <kbd className="kbd">Esc</kbd> አዲስ ፈተና
              </p>
            </div>
          </motion.div>
        ) : session.result ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8">
            <TestResults
              result={session.result}
              kindLabel={settingsLabel(settings)}
              notice={notice}
              previousBest={previousBest}
              rejected={rejected}
              onRetry={restartSame}
              onNext={restartNew}
              footer={<RankLine score={rejected ? null : rankedScore(settings, session.result)} />}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
