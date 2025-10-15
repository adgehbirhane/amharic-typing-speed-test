'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { TypingTestState } from '@/types/typing';

interface TypingTestProps {
  state: TypingTestState;
  onInput: (input: string) => void;
  onStart: () => void;
  disabled?: boolean;
  showCursor?: boolean;
}

export function TypingTest({
  state,
  onInput,
  onStart,
  disabled = false,
  showCursor = true
}: TypingTestProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (state.isStarted && inputRef.current) {
      inputRef.current.focus();
    }
  }, [state.isStarted]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!state.isStarted) {
      onStart();
    }
    onInput(e.target.value);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleContainerClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const renderText = () => {
    const { currentText, userInput } = state;
    const characters = [];

    for (let i = 0; i < currentText.length; i++) {
      const char = currentText[i];
      const userChar = userInput[i];
      let className = 'char';

      if (i < userInput.length) {
        if (userChar === char) {
          className += ' correct';
        } else {
          className += ' incorrect';
        }
      }

      // Add cursor before the current character if this is the typing position
      if (i === userInput.length && showCursor && isFocused && !state.isFinished) {
        characters.push(
          <span key={`cursor-${i}`} className="caret"></span>
        );
      }

      characters.push(
        <span key={i} className={className}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      );
    }

    // Add extra characters if user typed more than expected
    for (let i = currentText.length; i < userInput.length; i++) {
      characters.push(
        <span key={i} className="char extra">
          {userInput[i]}
        </span>
      );
    }

    // Add cursor at the end if user has typed all characters
    if (userInput.length >= currentText.length && showCursor && isFocused && !state.isFinished) {
      characters.push(
        <span key="cursor-end" className="caret"></span>
      );
    }

    return characters;
  };

  return (
    <motion.div
      className="w-full max-w-6xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Focus prompt */}
      {!isFocused && !state.isFinished && (
        <motion.div
          className="text-center mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <p className="text-sub text-sm">
            እዚህ ጠቅ ያድርጉ ወይም መተየብ ይጀምሩ
          </p>
        </motion.div>
      )}
          <br/>

      {/* Typing area */}
      <motion.div
        onClick={handleContainerClick}
        className="relative h-[200px] p-8 cursor-text rounded-lg bg-sub-alt/10 hover:bg-sub-alt/20 transition-all duration-200 overflow-hidden"
        whileHover={{ scale: 1.01 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="typing-text text-md leading-relaxed h-full overflow-y-auto">
          {renderText()}
        </div>

        {/* Hidden input */}
        <input
          ref={inputRef}
          type="text"
          value={state.userInput}
          onChange={handleInput}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled || state.isFinished}
          className="absolute opacity-0 pointer-events-none"
          style={{
            position: 'fixed',
            top: '-100px',
            left: '-100px',
            width: '1px',
            height: '1px'
          }}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
        />
      </motion.div>

      {/* Progress indicator */}
      <div className="mt-4 text-center">
        <span className="text-sub text-sm">
          {state.userInput.length} / {state.currentText.length}
        </span>
        <div className="text-xs text-sub/80">
          <span className="inline-block mx-2">tab + enter - ፈተናን እንደገና ጀምር</span><br />
          <span className="inline-block mx-2">esc - ፈተናን ዳግም አስጀምር</span>
        </div>
      </div>
    </motion.div>
  );
}
