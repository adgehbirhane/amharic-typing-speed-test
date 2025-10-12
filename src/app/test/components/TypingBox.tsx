// src/components/TypingBox.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { TypingTestState } from '@/types/typing';

interface TypingBoxProps {
  state: TypingTestState;
  onInput: (input: string) => void;
  onStart: () => void;
  disabled?: boolean;
}

export function TypingBox({ state, onInput, onStart, disabled = false }: TypingBoxProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isComposing, setIsComposing] = useState(false);

  useEffect(() => {
    if (state.isStarted && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [state.isStarted]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!state.isStarted) {
      onStart();
    }
    onInput(e.target.value);
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = () => {
    setIsComposing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Backspace' && textareaRef.current) {
      const cursorPos = textareaRef.current.selectionStart;
      if (cursorPos === 0) {
        e.preventDefault();
      }
    }
  };

  const handleContainerClick = () => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const renderTextWithHighlighting = () => {
    const { currentText, userInput } = state;
    const maxLength = Math.max(currentText.length, userInput.length);
    const characters = [];

    // Render all typed characters
    for (let index = 0; index < maxLength; index++) {
      const originalChar = currentText[index] || '';
      const userChar = userInput[index] || '';

      let style: React.CSSProperties = { color: 'var(--text-muted)' };

      if (userChar) {
        if (originalChar === userChar) {
          style = {
            color: 'var(--success)',
            backgroundColor: 'var(--success-bg)'
          };
        } else {
          style = {
            color: 'var(--error)',
            backgroundColor: 'var(--error-bg)'
          };
        }
      }

      characters.push(
        <span key={index} style={style}>
          {originalChar || userChar}
        </span>
      );
    }

    // Add cursor at the current position
    if (!isComposing && !state.isFinished) {
      const cursorPosition = userInput.length;
      
      // If cursor is at the end, add it after the last character
      if (cursorPosition >= maxLength) {
        characters.push(
          <span 
            key="cursor"
            className="blinking-cursor"
            style={{
              display: 'inline-block',
              width: '2px',
              height: '1.2em',
              backgroundColor: 'var(--primary)',
              marginLeft: '1px',
              verticalAlign: 'middle'
            }}
          />
        );
      } else {
        // If cursor is in the middle, insert it at the correct position
        const charWithCursor = (
          <span key={`cursor-${cursorPosition}`} style={{ position: 'relative' }}>
            {characters[cursorPosition]}
            <span 
              className="blinking-cursor"
              style={{
                position: 'absolute',
                left: '0',
                top: '0',
                bottom: '0',
                width: '2px',
                backgroundColor: 'var(--primary)'
              }}
            />
          </span>
        );
        characters[cursorPosition] = charWithCursor;
      }
    }

    return characters;
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <div
          ref={containerRef}
          onClick={handleContainerClick}
          className="min-h-[120px] p-4 rounded-lg typing-text cursor-text relative"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
            borderWidth: '1px',
            borderStyle: 'solid'
          }}
        >
          <div className="whitespace-pre-wrap font-mono text-lg leading-relaxed">
            {renderTextWithHighlighting()}
          </div>
        </div>

        <div className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Progress: {state.userInput.length} / {state.currentText.length} characters
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={state.userInput}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        disabled={disabled || state.isFinished}
        className="absolute opacity-0 pointer-events-none"
        style={{ 
          height: '1px', 
          width: '1px', 
          position: 'fixed',
          top: '-100px',
          left: '-100px'
        }}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
      />

      {state.isFinished && (
        <div
          className="absolute inset-0 flex items-center justify-center rounded-lg"
          style={{
            backgroundColor: 'var(--surface)',
            opacity: 0.75,
            zIndex: 20
          }}
        >
          <span className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Test Completed!
          </span>
        </div>
      )}

      <style>{`
        .blinking-cursor {
          animation: blink 1s step-end infinite;
        }
        
        @keyframes blink {
          0%, 50% {
            opacity: 1;
          }
          51%, 100% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}