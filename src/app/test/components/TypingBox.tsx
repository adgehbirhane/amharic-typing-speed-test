'use client';

import React, { useEffect, useRef } from 'react';
import { TypingTestState } from '@/types/typing';

interface TypingBoxProps {
  state: TypingTestState;
  onInput: (input: string) => void;
  onStart: () => void;
  disabled?: boolean;
}

export function TypingBox({ state, onInput, onStart, disabled = false }: TypingBoxProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Prevent backspace from going beyond current input
    if (e.key === 'Backspace' && textareaRef.current) {
      const cursorPos = textareaRef.current.selectionStart;
      if (cursorPos === 0) {
        e.preventDefault();
      }
    }
  };

  const renderTextWithHighlighting = () => {
    const { currentText, userInput } = state;
    const maxLength = Math.max(currentText.length, userInput.length);
    
    return Array.from({ length: maxLength }, (_, index) => {
      const originalChar = currentText[index] || '';
      const userChar = userInput[index] || '';
      
      let style: React.CSSProperties = { color: 'var(--text-muted)' }; // Not typed yet
      
      if (userChar) {
        if (originalChar === userChar) {
          style = { 
            color: 'var(--success)', 
            backgroundColor: 'var(--success-bg)' 
          }; // Correct
        } else {
          style = { 
            color: 'var(--error)', 
            backgroundColor: 'var(--error-bg)' 
          }; // Incorrect
        }
      }
      
      return (
        <span key={index} style={style}>
          {originalChar || userChar}
        </span>
      );
    });
  };

  return (
    <div className="space-y-4">
      {/* Text to type */}
      <div className="relative">
        <div 
          className="min-h-[120px] p-4 rounded-lg typing-text"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
            borderWidth: '1px',
            borderStyle: 'solid'
          }}
        >
          <div className="whitespace-pre-wrap">
            {renderTextWithHighlighting()}
          </div>
        </div>
        
        {/* Progress indicator */}
        <div 
          className="mt-2 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Progress: {state.userInput.length} / {state.currentText.length} characters
        </div>
      </div>

      {/* Input area */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={state.userInput}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={disabled || state.isFinished}
          placeholder={state.isStarted ? "Start typing..." : "Click here and start typing to begin the test"}
          className="w-full min-h-[100px] p-4 rounded-lg typing-input resize-none focus:outline-none focus:ring-2 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--card-bg)',
            color: 'var(--text-primary)',
            borderWidth: '1px',
            borderStyle: 'solid',
            focusRingColor: 'var(--primary)'
          }}
        />
        
        {state.isFinished && (
          <div 
            className="absolute inset-0 flex items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'var(--surface)',
              opacity: 0.75
            }}
          >
            <span 
              className="text-lg font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Test Completed!
            </span>
          </div>
        )}
      </div>

      {/* Instructions */}
      {!state.isStarted && (
        <div 
          className="text-sm p-3 rounded-lg"
        >
          <p className="font-medium mb-1">Instructions:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Type the text above exactly as shown</li>
            <li>The timer will start when you begin typing</li>
            <li>Use your Amharic keyboard layout</li>
            <li>Focus on accuracy - errors will reduce your score</li>
          </ul>
        </div>
      )}
    </div>
  );
}
