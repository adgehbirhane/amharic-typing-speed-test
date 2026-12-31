'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { applyBackspace, applyKey, EMPTY_KEYBOARD, isKeyboardChar, type KeyboardState } from '@/lib/input/amharicKeyboard';

/**
 * Lets people without an Amharic input method type Amharic: Latin key presses in
 * the box become Ethiopic letters (s → ስ, then e → ሰ).
 *
 * Only plain key presses are changed. Text from a real Amharic input method,
 * which arrives as Ethiopic or through composition, is left alone, so the
 * built-in keyboard can stay on for everyone.
 */
export function useAmharicKeyboard(
  inputRef: RefObject<HTMLInputElement | null>,
  { enabled, onValue }: { enabled: boolean; onValue: (value: string) => boolean | void },
) {
  const stateRef = useRef<KeyboardState>(EMPTY_KEYBOARD);
  const onValueRef = useRef(onValue);
  onValueRef.current = onValue;

  useEffect(() => {
    const el = inputRef.current;
    if (!el || !enabled) return;
    stateRef.current = EMPTY_KEYBOARD;

    const onBeforeInput = (e: InputEvent) => {
      if (e.isComposing || e.inputType !== 'insertText' || !e.data) {
        stateRef.current = EMPTY_KEYBOARD;
        return;
      }
      if (e.data.length !== 1 || !isKeyboardChar(e.data)) {
        // Space, digits and other keys end the word and are typed as they are.
        stateRef.current = EMPTY_KEYBOARD;
        return;
      }
      e.preventDefault();
      const { value, state } = applyKey(el.value, stateRef.current, e.data);
      stateRef.current = state;
      // A value held back (stop on error, no backspace) leaves nothing being built.
      if (onValueRef.current(value) === false) stateRef.current = EMPTY_KEYBOARD;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Backspace' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const result = applyBackspace(el.value, stateRef.current);
      if (!result) {
        stateRef.current = EMPTY_KEYBOARD;
        return;
      }
      e.preventDefault();
      stateRef.current = result.state;
      if (onValueRef.current(result.value) === false) stateRef.current = EMPTY_KEYBOARD;
    };

    el.addEventListener('beforeinput', onBeforeInput);
    el.addEventListener('keydown', onKeyDown);
    return () => {
      el.removeEventListener('beforeinput', onBeforeInput);
      el.removeEventListener('keydown', onKeyDown);
    };
  }, [inputRef, enabled]);
}
