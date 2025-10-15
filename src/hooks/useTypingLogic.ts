'use client';

import { useState, useEffect, useCallback } from 'react';
import { TypingTestState, TypingResult, TestConfig } from '@/types/typing';
import { generateTypingResult } from '@/utils/formatTime';
import { generateText } from '@/utils/randomTextSelector';

interface ExtendedTestConfig extends TestConfig {
  mode?: 'time' | 'words' | 'quote' | 'zen';
  wordCount?: number;
  language?: 'amharic' | 'english';
}

export function useTypingLogic(config: ExtendedTestConfig) {
  const [state, setState] = useState<TypingTestState>({
    isStarted: false,
    isFinished: false,
    currentText: '',
    userInput: '',
    startTime: null,
    endTime: null,
    errors: 0,
    totalCharacters: 0,
    correctCharacters: 0,
  });

  const [result, setResult] = useState<TypingResult | null>(null);

  // Initialize with text based on test mode - only in browser
  useEffect(() => {
    // Ensure we're in browser environment before selecting text
    if (typeof window !== 'undefined') {
      const text = generateText(
        config.mode || 'time',
        config.difficulty,
        config.wordCount,
        config.language || 'amharic'
      );
      setState(prev => ({
        ...prev,
        currentText: text,
        totalCharacters: text.length,
      }));
    }
  }, [config.difficulty, config.mode, config.wordCount, config.language]);

  const startTest = useCallback(() => {
    setState(prev => ({
      ...prev,
      isStarted: true,
      startTime: Date.now(),
      userInput: '',
      errors: 0,
      correctCharacters: 0,
    }));
  }, []);

  const handleInput = useCallback((input: string) => {
    if (!state.isStarted || state.isFinished) return;

    setState(prev => {
      const newErrors = calculateErrors(prev.currentText, input);
      const newCorrectCharacters = input.length - newErrors;

      // Check if test should finish (user completed the text)
      const shouldFinish = input.length >= prev.currentText.length;

      return {
        ...prev,
        userInput: input,
        errors: newErrors,
        correctCharacters: newCorrectCharacters,
        isFinished: shouldFinish,
        endTime: shouldFinish ? Date.now() : prev.endTime,
      };
    });
  }, [state.isStarted, state.isFinished]);

  const finishTest = useCallback(() => {
    if (!state.isStarted || state.isFinished) return;

    const endTime = Date.now();
    const timeElapsed = state.startTime ? endTime - state.startTime : 0;

    const finalResult = generateTypingResult(
      state.correctCharacters,
      state.userInput.length, // Use actual typed characters as total
      state.errors,
      timeElapsed
    );

    setState(prev => ({
      ...prev,
      isFinished: true,
      endTime,
    }));

    setResult(finalResult);
  }, [state.isStarted, state.isFinished, state.startTime, state.correctCharacters, state.userInput.length, state.errors]);

  // Auto-finish test when user completes the text
  useEffect(() => {
    if (state.isFinished && state.startTime && !result) {
      const timeElapsed = (state.endTime || Date.now()) - state.startTime;
      const finalResult = generateTypingResult(
        state.correctCharacters,
        state.userInput.length,
        state.errors,
        timeElapsed
      );
      setResult(finalResult);
    }
  }, [state.isFinished, state.startTime, state.endTime, state.correctCharacters, state.userInput.length, state.errors, result]);

  const resetTest = useCallback(() => {
    const text = generateText(
      config.mode || 'time',
      config.difficulty,
      config.wordCount,
      config.language || 'amharic'
    );
    setState({
      isStarted: false,
      isFinished: false,
      currentText: text,
      userInput: '',
      startTime: null,
      endTime: null,
      errors: 0,
      totalCharacters: text.length,
      correctCharacters: 0,
    });
    setResult(null);
  }, [config.difficulty, config.mode, config.wordCount, config.language]);

  return {
    state,
    result,
    startTest,
    handleInput,
    finishTest,
    resetTest,
  };
}

function calculateErrors(originalText: string, userInput: string): number {
  let errors = 0;
  const minLength = Math.min(originalText.length, userInput.length);
  
  for (let i = 0; i < minLength; i++) {
    if (originalText[i] !== userInput[i]) {
      errors++;
    }
  }
  
  // Add extra characters as errors
  if (userInput.length > originalText.length) {
    errors += userInput.length - originalText.length;
  }
  
  return errors;
}