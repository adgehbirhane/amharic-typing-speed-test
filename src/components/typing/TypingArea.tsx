'use client';

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { charStatuses } from '@/lib/typing/metrics';
import { useAmharicKeyboard } from '@/hooks/useAmharicKeyboard';
import { useOptions } from '@/hooks/useOptions';
import { useKeySounds } from '@/hooks/useKeySounds';
import { KeyHint } from './KeyHint';
import type { Language } from '@/lib/typing/types';

export interface TypingAreaHandle {
  focus: () => void;
}

interface TypingAreaProps {
  text: string;
  input: string;
  language: Language;
  /** Returns false when the value was held back by a typing option. */
  onInput: (value: string, composing: boolean) => boolean | void;
  /** Tab or Escape: restart. */
  onRestart?: () => void;
  disabled?: boolean;
  /** Number of lines shown at once; the view follows the caret. */
  lines?: number;
  /** Text shown over the passage while the box is not focused. */
  focusHint?: string;
  /** Focus the box as soon as it appears. */
  autoFocus?: boolean;
  className?: string;
}

const NAVIGATION_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']);

/**
 * The passage with live per-character feedback and a smooth caret.
 *
 * A transparent input covers the passage, so a tap or click anywhere focuses
 * it (and opens the keyboard on phones), and input methods for Amharic work
 * normally. The caret is always kept at the end of the input: typing in the
 * middle is not allowed, just like Monkeytype.
 */
export const TypingArea = forwardRef<TypingAreaHandle, TypingAreaProps>(function TypingArea(
  { text, input, language, onInput, onRestart, disabled = false, lines = 3, focusHint, autoFocus = false, className = '' },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const composingRef = useRef(false);
  const [focused, setFocused] = useState(false);
  const options = useOptions();
  const amharic = language === 'amharic';

  useAmharicKeyboard(inputRef, {
    enabled: amharic && options.builtInKeyboard && !disabled,
    onValue: (value) => onInput(value, false),
  });

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus({ preventScroll: true }),
  }));

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
    // Only when the box first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statuses = useMemo(() => charStatuses(text, input), [text, input]);

  // A sound for each new letter (nothing on backspace or a new passage).
  const sound = useKeySounds();
  const previousInputRef = useRef(input);
  useEffect(() => {
    const previous = previousInputRef.current;
    previousInputRef.current = input;
    if (disabled || input.length <= previous.length || !input.startsWith(previous.slice(0, -1))) return;
    // Blind mode keeps mistakes hidden, so no error sound either.
    sound(options.blindMode || statuses[input.length - 1] !== 'incorrect');
  }, [input, statuses, disabled, sound, options.blindMode]);
  // The letter being typed: the last one while it is still being built (ስ on the way to ሰ), else the next.
  const hintIndex = input.length > 0 && statuses[input.length - 1] === 'pending' ? input.length - 1 : input.length;
  const showHint = amharic && options.keyHints && !disabled && hintIndex < text.length;

  // Group each word with the space after it, so lines wrap between words
  // (never inside one) and no line starts with a space.
  const words = useMemo(() => {
    const result: { start: number; chars: string[] }[] = [];
    let current: { start: number; chars: string[] } | null = null;
    for (let i = 0; i < text.length; i++) {
      if (!current) current = { start: i, chars: [] };
      current.chars.push(text[i]);
      if (text[i] === ' ' && text[i + 1] !== ' ') {
        result.push(current);
        current = null;
      }
    }
    if (current) result.push(current);
    return result;
  }, [text]);

  // Move the caret and keep its line in view (second line once past the first).
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const caret = caretRef.current;
    if (!viewport || !caret) return;
    const index = Math.min(input.length, text.length);
    const atEnd = index >= text.length;
    const target = charRefs.current[atEnd ? text.length - 1 : index];
    if (!target) {
      caret.style.transform = 'translate(0px, 0px)';
      return;
    }
    const left = target.offsetLeft + (atEnd ? target.offsetWidth : 0);
    const top = target.offsetTop;
    caret.style.height = `${target.offsetHeight}px`;
    caret.style.transform = `translate(${left}px, ${top}px)`;

    const lineHeight = target.offsetHeight || 1;
    const desired = Math.max(0, top - lineHeight);
    if (Math.abs(viewport.scrollTop - desired) > 2) {
      viewport.scrollTo({ top: desired, behavior: input.length === 0 ? 'auto' : 'smooth' });
    }
  }, [input.length, text]);

  const keepCaretAtEnd = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Tab' || e.key === 'Escape') && onRestart) {
      e.preventDefault();
      onRestart();
      return;
    }
    if (NAVIGATION_KEYS.has(e.key)) e.preventDefault();
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={viewportRef}
        className="typing-viewport relative overflow-hidden"
        style={{ height: `calc(${lines} * var(--typing-line-height))` }}
        aria-hidden="true"
      >
        <div
          className={`typing-text relative transition-[filter,opacity] duration-200 ${
            !focused && !disabled ? 'blur-[3px] opacity-60' : ''
          }`}
          lang={language === 'amharic' ? 'am' : 'en'}
        >
          {words.map((word) => (
            <span key={word.start} className="word">
              {word.chars.map((char, offset) => {
                const index = word.start + offset;
                return (
                  <span
                    key={index}
                    ref={(el) => {
                      charRefs.current[index] = el;
                    }}
                    className={`char ${char === ' ' ? 'space' : ''} ${statuses[index]}`}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                );
              })}
            </span>
          ))}
          <span
            ref={caretRef}
            className={`caret ${input.length === 0 ? 'caret-idle' : ''} ${focused && !disabled ? '' : 'invisible'}`}
          />
        </div>
      </div>

      {!focused && !disabled && focusHint && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-main text-base sm:text-lg">{focusHint}</span>
        </div>
      )}

      <input
        ref={inputRef}
        type="text"
        value={input}
        aria-label={language === 'amharic' ? 'እዚህ ይተይቡ' : 'Type here'}
        onChange={(e) => onInput(e.target.value, composingRef.current)}
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          composingRef.current = false;
          onInput(e.currentTarget.value, false);
        }}
        onKeyDown={handleKeyDown}
        onSelect={keepCaretAtEnd}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        disabled={disabled}
        className="typing-input absolute inset-0 h-full w-full cursor-text opacity-0"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode="text"
        enterKeyHint="next"
        data-testid="typing-input"
      />
      {showHint && (
        <div className="mt-3 flex h-8 items-center justify-center text-sm text-sub" aria-live="off" data-testid="key-hint">
          <KeyHint char={text[hintIndex]} />
        </div>
      )}
    </div>
  );
});
