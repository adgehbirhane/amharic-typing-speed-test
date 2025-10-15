'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTypingLogic } from '@/hooks/useTypingLogic';
import { useTimer } from '@/hooks/useTimer';
import { TypingTest } from '@/components/TypingTest';
import { TestConfig, TestMode, TimeOption, WordOption, DifficultyOption, LanguageOption } from '@/components/TestConfig';
import { TestResults } from '@/components/TestResults';

export default function Home() {
  // Test configuration state
  const [mode, setMode] = useState<TestMode>('time');
  const [timeOption, setTimeOption] = useState<TimeOption>(30);
  const [wordOption, setWordOption] = useState<WordOption>(25);
  const [difficulty, setDifficulty] = useState<DifficultyOption>('medium');
  const [language, setLanguage] = useState<LanguageOption>('amharic');

  // Create test config based on current settings
  const testConfig = {
    mode,
    duration: mode === 'time' ? timeOption : 60, // Default duration for non-time modes
    wordCount: mode === 'words' ? wordOption : 25,
    difficulty,
    language,
    textLength: 'medium' as const,
  };

  const {
    state,
    result,
    startTest,
    handleInput,
    finishTest,
    resetTest,
  } = useTypingLogic(testConfig);

  const {
    timeLeft,
    isRunning,
    start: startTimer,
    reset: resetTimer,
    stop: stopTimer,
  } = useTimer(testConfig.duration, state.isStarted, finishTest);

  // Start timer when test starts (only for time mode)
  useEffect(() => {
    if (state.isStarted && !isRunning && mode === 'time') {
      startTimer();
    }
  }, [state.isStarted, isRunning, startTimer, mode]);

  // Stop timer when test finishes
  useEffect(() => {
    if (state.isFinished) {
      stopTimer();
    }
  }, [state.isFinished, stopTimer]);

  // Handle test restart
  const handleRestart = useCallback(() => {
    resetTest();
    resetTimer();
  }, [resetTest, resetTimer]);

  // Handle next test (restart with new text)
  const handleNextTest = useCallback(() => {
    resetTest();
    resetTimer();
  }, [resetTest, resetTimer]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Tab to restart test
      if (e.key === 'Tab' && (state.isFinished || state.isStarted)) {
        e.preventDefault();
        handleRestart();
      }
      // Escape to reset test
      if (e.key === 'Escape' && state.isStarted) {
        e.preventDefault();
        handleRestart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isFinished, state.isStarted, handleRestart]);

  return (
      <div className="content-center p-14 sm:p-16 md:p-20">
        <div className="mx-auto w-full content-center">
          <br/>
          {/* Test Configuration */}
          {!state.isStarted && !state.isFinished && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="text-center mb-8"
            >
              <TestConfig
                mode={mode}
                timeOption={timeOption}
                wordOption={wordOption}
                difficulty={difficulty}
                language={language}
                onModeChange={setMode}
                onTimeChange={setTimeOption}
                onWordChange={setWordOption}
                onDifficultyChange={setDifficulty}
                onLanguageChange={setLanguage}
              />
            </motion.div>
          )}
          <br/>

          {/* Timer Display (for time mode) */}
          {mode === 'time' && state.isStarted && !state.isFinished && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="text-center mb-8"
            >
              <div className="text-main text-4xl font-medium">
                {Math.ceil(timeLeft/1200)} ms
              </div>
            </motion.div>
          )}
          <br/>

          {/* Main Content Area */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="flex flex-col items-center"
          >
            <AnimatePresence mode="wait">
              {!state.isFinished ? (
                <TypingTest
                  key="typing-test"
                  state={state}
                  onInput={handleInput}
                  onStart={startTest}
                  disabled={state.isFinished}
                />
              ) : result ? (
                <TestResults
                  key="test-results"
                  result={result}
                  onRestart={handleRestart}
                  onNextTest={handleNextTest}
                />
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
  );
}