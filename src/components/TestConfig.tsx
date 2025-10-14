'use client';

import React from 'react';

export type TestMode = 'time' | 'words' | 'quote' | 'zen';
export type TimeOption = 15 | 30 | 60 | 120;
export type WordOption = 10 | 25 | 50 | 100;
export type DifficultyOption = 'easy' | 'medium' | 'hard';

interface TestConfigProps {
  mode: TestMode;
  timeOption: TimeOption;
  wordOption: WordOption;
  difficulty: DifficultyOption;
  onModeChange: (mode: TestMode) => void;
  onTimeChange: (time: TimeOption) => void;
  onWordChange: (words: WordOption) => void;
  onDifficultyChange: (difficulty: DifficultyOption) => void;
}

export function TestConfig({
  mode,
  timeOption,
  wordOption,
  difficulty,
  onModeChange,
  onTimeChange,
  onWordChange,
  onDifficultyChange,
}: TestConfigProps) {
  const timeOptions: TimeOption[] = [15, 30, 60, 120];
  const wordOptions: WordOption[] = [10, 25, 50, 100];
  const difficultyOptions: DifficultyOption[] = ['easy', 'medium', 'hard'];

  return (
    <div className="flex flex-row gap-4 items-center justify-center">
      {/* Test Mode Selection */}
      <div className="flex items-center gap-2 justify-center">
        <button
          onClick={() => onModeChange('time')}
          className={`config-button ${mode === 'time' ? 'active' : ''}`}
        >
          time
        </button>
        <button
          onClick={() => onModeChange('words')}
          className={`config-button ${mode === 'words' ? 'active' : ''}`}
        >
          words
        </button>
        <button
          onClick={() => onModeChange('quote')}
          className={`config-button ${mode === 'quote' ? 'active' : ''}`}
        >
          quote
        </button>
        <button
          onClick={() => onModeChange('zen')}
          className={`config-button ${mode === 'zen' ? 'active' : ''}`}
        >
          zen
        </button>
      </div>


      {/* Time/Words Options */}
      {(mode === 'time' || mode === 'words') && (
        <div className="flex items-center gap-2 justify-center">
          <span className='text-main'>|</span>
          {mode === 'time' && timeOptions.map((time) => (
            <button
              key={time}
              onClick={() => onTimeChange(time)}
              className={`config-button ${timeOption === time ? 'active' : ''}`}
            >
              {time}
            </button>
          ))}
          {mode === 'words' && wordOptions.map((words) => (
            <button
              key={words}
              onClick={() => onWordChange(words)}
              className={`config-button ${wordOption === words ? 'active' : ''}`}
            >
              {words}
            </button>
          ))}
        </div>
      )}


      {/* Difficulty Selection */}
      <div className="flex items-center gap-2 justify-center">
      <span className='text-main'>|</span>
        {difficultyOptions.map((diff) => (
          <button
            key={diff}
            onClick={() => onDifficultyChange(diff)}
            className={`config-button ${difficulty === diff ? 'active' : ''}`}
          >
            {diff}
          </button>
        ))}
      </div>
    </div>
  );
}
