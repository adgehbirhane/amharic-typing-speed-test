'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  averageWordLength,
  buildResult,
  committedMistakes,
  measureProgress,
  netWpm,
  rawWpm,
} from '@/lib/typing/metrics';
import type { Language, SpeedSample, TypingResult } from '@/lib/typing/types';
import { useOptions } from '@/hooks/useOptions';
import { gateInput } from '@/lib/typing/strict';

export type SessionStatus = 'idle' | 'running' | 'finished';

/** Append more text in time mode when fewer than this many characters are left. */
const EXTEND_WHEN_LEFT = 60;
const TICK_MS = 100;

export interface TypingSessionOptions {
  /** Creates the text for a new test. */
  createText: () => string;
  /** Time mode only: returns more text to append after the given passage. */
  extendText?: (lastPassage: string) => string;
  /** Time mode only: test length. Without it the test ends when the text is done. */
  durationMs?: number;
  language: Language;
  /** A new text is created whenever this changes. */
  configKey: string;
  /** Start on the first keystroke (default). Set false when the caller starts it, as in a race. */
  startOnType?: boolean;
  /** Finish only when the whole text is typed correctly (the race), not just reached. */
  requireCorrect?: boolean;
  onFinish?: (result: TypingResult, details: FinishDetails) => void;
}

export interface FinishDetails {
  text: string;
  input: string;
  mistakePositions: ReadonlySet<number>;
  /** Milliseconds each character took, from the previous character done to this one done right. */
  charTimes?: ReadonlyMap<number, number>;
}

export function useTypingSession({
  createText,
  extendText,
  durationMs,
  language,
  configKey,
  startOnType = true,
  requireCorrect = false,
  onFinish,
}: TypingSessionOptions) {
  const [text, setText] = useState('');
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [result, setResult] = useState<TypingResult | null>(null);
  const [now, setNow] = useState(0);

  // Mirrors of state for timer callbacks, which must not read stale values.
  const textRef = useRef('');
  const inputRef = useRef('');
  const statusRef = useRef<SessionStatus>('idle');
  const startedAtRef = useRef<number | null>(null);
  const mistakesRef = useRef<Set<number>>(new Set());
  const checkedUpToRef = useRef(0);
  const lastPassageRef = useRef('');
  const initialTextRef = useRef('');
  const samplesRef = useRef<SpeedSample[]>([]);
  const lastSampleRef = useRef({ second: 0, typedChars: 0, mistakes: 0 });
  // When each character was first right, for the per-letter speed map.
  const doneAtRef = useRef<number[]>([]);
  const charTimesRef = useRef<Map<number, number>>(new Map());

  const { stopOnError, noBackspace } = useOptions();
  const rulesRef = useRef({ stopOnError, noBackspace });
  rulesRef.current = { stopOnError, noBackspace };

  const optionsRef = useRef({ createText, extendText, durationMs, language, onFinish });
  optionsRef.current = { createText, extendText, durationMs, language, onFinish };

  const setStatusBoth = (next: SessionStatus) => {
    statusRef.current = next;
    setStatus(next);
  };

  const reset = useCallback((nextText?: string) => {
    const fresh = nextText ?? optionsRef.current.createText();
    textRef.current = fresh;
    inputRef.current = '';
    lastPassageRef.current = fresh;
    initialTextRef.current = fresh;
    startedAtRef.current = null;
    mistakesRef.current = new Set();
    checkedUpToRef.current = 0;
    samplesRef.current = [];
    lastSampleRef.current = { second: 0, typedChars: 0, mistakes: 0 };
    doneAtRef.current = [];
    charTimesRef.current = new Map();
    setText(fresh);
    setInput('');
    setResult(null);
    setNow(0);
    setStatusBoth('idle');
  }, []);

  // New text on mount and whenever the settings change.
  useEffect(() => {
    reset();
  }, [configKey, reset]);

  const finish = useCallback((endedAt: number) => {
    if (statusRef.current !== 'running' || startedAtRef.current === null) return;
    const { durationMs: limit, language: lang, onFinish: done } = optionsRef.current;
    const elapsed = Math.min(endedAt - startedAtRef.current, limit ?? Infinity);
    const finalResult = buildResult({
      target: textRef.current,
      input: inputRef.current,
      language: lang,
      elapsedMs: elapsed,
      mistakePositions: mistakesRef.current,
      samples: samplesRef.current,
    });
    setStatusBoth('finished');
    setResult(finalResult);
    setNow(endedAt);
    done?.(finalResult, {
      text: textRef.current,
      input: inputRef.current,
      mistakePositions: new Set(mistakesRef.current),
      charTimes: new Map(charTimesRef.current),
    });
  }, []);

  const start = useCallback(() => {
    if (statusRef.current !== 'idle') return;
    const t = Date.now();
    startedAtRef.current = t;
    setNow(t);
    setStatusBoth('running');
  }, []);

  const takeSamples = useCallback((at: number) => {
    const startedAt = startedAtRef.current;
    if (startedAt === null) return;
    const { language: lang } = optionsRef.current;
    const avgLen = averageWordLength(textRef.current);
    const second = Math.floor((at - startedAt) / 1000);
    while (lastSampleRef.current.second < second) {
      const s = lastSampleRef.current.second + 1;
      const typedChars = inputRef.current.length;
      const progress = measureProgress(textRef.current, inputRef.current);
      const sample: SpeedSample = {
        second: s,
        wpm: netWpm(progress, lang, s * 1000),
        raw: rawWpm(Math.max(0, typedChars - lastSampleRef.current.typedChars), lang, 1000, avgLen),
        errors: Math.max(0, mistakesRef.current.size - lastSampleRef.current.mistakes),
      };
      samplesRef.current = [...samplesRef.current, sample];
      lastSampleRef.current = { second: s, typedChars, mistakes: mistakesRef.current.size };
    }
  }, []);

  // Clock: drives the countdown, per-second samples and the time limit.
  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      const t = Date.now();
      takeSamples(t);
      setNow(t);
      const { durationMs: limit } = optionsRef.current;
      if (limit !== undefined && startedAtRef.current !== null && t - startedAtRef.current >= limit) {
        finish(startedAtRef.current + limit);
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [status, finish, takeSamples]);

  /**
   * Handle a new value from the input box. `composing` is true while an input
   * method editor is still building a character.
   */
  const handleInput = useCallback(
    (rawValue: string, composing = false): boolean => {
      if (statusRef.current === 'finished') return false;
      if (statusRef.current === 'idle') {
        if (!startOnType || rawValue.length === 0) return false;
        start();
      }

      // Normalise line breaks and tabs to spaces; the text only has spaces.
      let value = rawValue.replace(/[\t\n\r]/g, ' ');
      let target = textRef.current;

      const { extendText: extend } = optionsRef.current;
      if (extend && value.length > target.length - EXTEND_WHEN_LEFT) {
        const more = extend(lastPassageRef.current);
        lastPassageRef.current = more;
        target = `${target} ${more}`;
        textRef.current = target;
        setText(target);
      }
      if (value.length > target.length) value = value.slice(0, target.length);

      if (!composing) {
        const { stopOnError, noBackspace } = rulesRef.current;
        const gated = gateInput(target, inputRef.current, value, { stopOnError, noBackspace });
        if (gated.mistakeAt !== null) mistakesRef.current.add(gated.mistakeAt);
        if (gated.value === inputRef.current && value !== inputRef.current) return false;
        value = gated.value;
      }

      checkedUpToRef.current = Math.min(checkedUpToRef.current, Math.max(0, value.length - 1));
      if (!composing) {
        for (const pos of committedMistakes(target, value, checkedUpToRef.current)) {
          mistakesRef.current.add(pos);
        }
        checkedUpToRef.current = Math.max(checkedUpToRef.current, value.length - 1);
      }

      inputRef.current = value;
      setInput(value);

      // Time each character from the previous one done to this one done right.
      const at = Date.now();
      const doneAt = doneAtRef.current;
      if (doneAt.length > value.length) doneAt.length = value.length;
      while (doneAt.length < value.length && value[doneAt.length] === target[doneAt.length]) {
        const i = doneAt.length;
        // The first letter starts the clock, so it has no time of its own.
        if (i > 0) charTimesRef.current.set(i, at - doneAt[i - 1]);
        doneAt.push(at);
      }

      const done = requireCorrect ? value === target : value.length >= target.length;
      if (done && !composing) {
        finish(Date.now());
      }
      return true;
    },
    [finish, start, startOnType, requireCorrect],
  );

  const startedAt = startedAtRef.current;
  const elapsedMs = status === 'idle' || startedAt === null ? 0 : Math.max(0, now - startedAt);

  const liveWpm = useMemo(() => {
    if (status !== 'running' || elapsedMs < 1000) return 0;
    return netWpm(measureProgress(text, input), language, elapsedMs);
  }, [status, elapsedMs, text, input, language]);

  return {
    text,
    input,
    status,
    result,
    elapsedMs: durationMs !== undefined ? Math.min(elapsedMs, durationMs) : elapsedMs,
    liveWpm,
    handleInput,
    start,
    /** Same text again. */
    retry: useCallback(() => reset(initialTextRef.current), [reset]),
    /** A new text. */
    next: useCallback(() => reset(), [reset]),
    /** Stop now and score what has been typed (zen mode, or the race ending). */
    finish: useCallback(() => finish(Date.now()), [finish]),
  };
}
