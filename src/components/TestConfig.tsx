'use client';

import React from 'react';

export type TestMode = 'time' | 'words' | 'quote' | 'zen';
export type TimeOption = 15 | 30 | 60 | 120;
export type WordOption = 10 | 25 | 50 | 100;
export type DifficultyOption = 'easy' | 'medium' | 'hard';
export type LanguageOption = 'amharic' | 'english';

interface TestConfigProps {
  mode: TestMode;
  timeOption: TimeOption;
  wordOption: WordOption;
  difficulty: DifficultyOption;
  language: LanguageOption;
  onModeChange: (mode: TestMode) => void;
  onTimeChange: (time: TimeOption) => void;
  onWordChange: (words: WordOption) => void;
  onDifficultyChange: (difficulty: DifficultyOption) => void;
  onLanguageChange: (language: LanguageOption) => void;
}

export function TestConfig({
  mode,
  timeOption,
  wordOption,
  difficulty,
  language,
  onModeChange,
  onTimeChange,
  onWordChange,
  onDifficultyChange,
  onLanguageChange,
}: TestConfigProps) {
  const timeOptions: TimeOption[] = [15, 30, 60, 120];
  const wordOptions: WordOption[] = [10, 25, 50, 100];
  const difficultyOptions: DifficultyOption[] = ['easy', 'medium', 'hard'];
  const languageOptions: LanguageOption[] = ['amharic', 'english'];

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-center py-4 sm:py-8 lg:py-16">
      {/* Test Mode Selection */}
      <div className="flex items-center gap-2 justify-center flex-wrap">
        <button
          onClick={() => onModeChange('time')}
          className={`config-button ${mode === 'time' ? 'active' : ''}`}
        >
          ጊዜ
        </button>
        <button
          onClick={() => onModeChange('words')}
          className={`config-button ${mode === 'words' ? 'active' : ''}`}
        >
          ቃላት
        </button>
        <button
          onClick={() => onModeChange('quote')}
          className={`config-button ${mode === 'quote' ? 'active' : ''}`}
        >
          ጥቅስ
        </button>
        <button
          onClick={() => onModeChange('zen')}
          className={`config-button ${mode === 'zen' ? 'active' : ''}`}
        >
          ዜን
        </button>
      </div>


      {/* Time/Words Options */}
      {(mode === 'time' || mode === 'words') && (
        <div className="flex items-center gap-2 justify-center flex-wrap">
          <span className='text-main hidden sm:inline'>|</span>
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
      <div className="flex items-center gap-2 justify-center flex-wrap">
      <span className='text-main hidden sm:inline'>|</span>
        {difficultyOptions.map((diff) => (
          <button
            key={diff}
            onClick={() => onDifficultyChange(diff)}
            className={`config-button ${difficulty === diff ? 'active' : ''}`}
          >
            {diff === 'easy' ? 'ቀላል' : diff === 'medium' ? 'መካከለኛ' : 'ከባድ'}
          </button>
        ))}
      </div>

      {/* Language Selection */}
      <div className="flex items-center gap-2 justify-center flex-wrap">
        <span className='text-main hidden sm:inline'>|</span>
        {languageOptions.map((lang) => (
          <button
            key={lang}
            onClick={() => onLanguageChange(lang)}
            className={`config-button ${language === lang ? 'active' : ''}`}
          >
            {lang === 'amharic' ? 'አማርኛ' : 'English'}
          </button>
        ))}
      </div>
    </div>
  );
}
