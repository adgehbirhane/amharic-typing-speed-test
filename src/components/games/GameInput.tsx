'use client';

import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import type { InputOutcome } from '@/lib/games/wordGame';
import type { Language } from '@/lib/typing/types';
import { useAmharicKeyboard } from '@/hooks/useAmharicKeyboard';
import { useOptions } from '@/hooks/useOptions';
import { useKeySounds } from '@/hooks/useKeySounds';

export interface GameInputHandle {
  focus: () => void;
  clear: () => void;
}

interface GameInputProps {
  language: Language;
  disabled?: boolean;
  /** Called on every change; returns what the box should show next. */
  onType: (value: string, options: { composing?: boolean; submit?: boolean }) => InputOutcome;
  onTypedChange?: (value: string) => void;
  placeholder?: string;
}

/**
 * The input box under a game. It stays visible so phones open their keyboard
 * and Amharic input methods can show the syllable being built.
 */
export const GameInput = forwardRef<GameInputHandle, GameInputProps>(function GameInput(
  { language, disabled = false, onType, onTypedChange, placeholder },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);
  const [value, setValue] = useState('');
  const [shake, setShake] = useState(0);

  const sound = useKeySounds();
  const apply = (outcome: InputOutcome) => {
    if (outcome.mistake || outcome.value.length > value.length) sound(!outcome.mistake);
    setValue(outcome.value);
    onTypedChange?.(outcome.value);
    if (outcome.mistake) setShake((n) => n + 1);
  };

  const options = useOptions();
  useAmharicKeyboard(inputRef, {
    enabled: language === 'amharic' && options.builtInKeyboard && !disabled,
    onValue: (next) => apply(onType(next, {})),
  });

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus({ preventScroll: true }),
    clear: () => {
      setValue('');
      onTypedChange?.('');
    },
  }));

  return (
    <div className="mx-auto w-full max-w-md">
      <input
        ref={inputRef}
        type="text"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={language === 'amharic' ? 'ቃሉን እዚህ ይተይቡ' : 'Type the word here'}
        lang={language === 'amharic' ? 'am' : 'en'}
        onChange={(e) => apply(onType(e.target.value, { composing: composingRef.current }))}
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          composingRef.current = false;
          apply(onType(e.currentTarget.value, {}));
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            apply(onType(e.currentTarget.value, { submit: true }));
          }
        }}
        onPaste={(e) => e.preventDefault()}
        className={`game-input w-full rounded-xl border-2 bg-sub-alt/50 px-4 py-3 text-center text-2xl text-text outline-none transition-colors placeholder:text-sub/70 focus:border-main ${
          shake === 0 ? 'border-transparent' : shake % 2 === 1 ? 'shake-a border-error/60' : 'shake-b border-error/60'
        }`}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        data-testid="game-input"
      />
    </div>
  );
});
