'use client';

import { useState, useEffect, useCallback } from 'react';
import { TypingTestState, TypingResult, TestConfig } from '@/types/typing';
import { generateTypingResult } from '@/utils/formatTime';
import { selectRandomText } from '@/utils/randomTextSelector';

export function useTypingLogic(config: TestConfig) {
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

  // Initialize with random text - only in browser
  useEffect(() => {
    // Ensure we're in browser environment before selecting text
    if (typeof window !== 'undefined') {
      const textSample = selectRandomText(config.difficulty);
      setState(prev => ({
        ...prev,
        currentText: textSample.text,
        totalCharacters: textSample.text.length,
      }));
    }
  }, [config.difficulty]);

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
      
      return {
        ...prev,
        userInput: input,
        errors: newErrors,
        correctCharacters: newCorrectCharacters,
      };
    });
  }, [state.isStarted, state.isFinished]);

  const finishTest = useCallback(() => {
    if (!state.isStarted || state.isFinished) return;

    const endTime = Date.now();
    const timeElapsed = state.startTime ? endTime - state.startTime : 0;
    
    const finalResult = generateTypingResult(
      state.correctCharacters,
      state.totalCharacters,
      state.errors,
      timeElapsed
    );

    setState(prev => ({
      ...prev,
      isFinished: true,
      endTime,
    }));

    setResult(finalResult);
  }, [state.isStarted, state.isFinished, state.startTime, state.correctCharacters, state.totalCharacters, state.errors]);

  const resetTest = useCallback(() => {
    const textSample = selectRandomText(config.difficulty);
    setState({
      isStarted: false,
      isFinished: false,
      currentText: textSample.text,
      userInput: '',
      startTime: null,
      endTime: null,
      errors: 0,
      totalCharacters: textSample.text.length,
      correctCharacters: 0,
    });
    setResult(null);
  }, [config.difficulty]);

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