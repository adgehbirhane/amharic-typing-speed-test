'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useTypingLogic } from '@/hooks/useTypingLogic';
import { useTimer } from '@/hooks/useTimer';
import { TypingBox } from './test/components/TypingBox';
import { Timer } from './test/components/Timer';
import { AccuracyMeter } from './test/components/AccuracyMeter';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { TEST_CONFIG } from '@/lib/constants';

export default function Home() {
  const [testConfig] = useState({
    duration: TEST_CONFIG.defaultDuration,
    difficulty: TEST_CONFIG.defaultDifficulty,
    textLength: TEST_CONFIG.defaultTextLength,
  });

  const [isResetting, setIsResetting] = useState(false);

  const {
    state,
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

  // Start timer when test starts
  useEffect(() => {
    if (state.isStarted && !isRunning) {
      startTimer();
    }
  }, [state.isStarted, isRunning, startTimer]);

  // Stop timer when test finishes
  useEffect(() => {
    if (state.isFinished) {
      stopTimer();
    }
  }, [state.isFinished, stopTimer]);

  const handleRetry = useCallback(async () => {
    if (isResetting) return; // Prevent multiple rapid clicks

    try {
      setIsResetting(true);
      
      // Reset both test logic and timer simultaneously
      await Promise.all([
        new Promise<void>((resolve) => {
          resetTest();
          resolve();
        }),
        new Promise<void>((resolve) => {
          resetTimer();
          resolve();
        })
      ]);

      // Optional: Add a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error('Error during reset:', error);
      // Fallback: individual resets if parallel fails
      resetTest();
      resetTimer();
    } finally {
      setIsResetting(false);
    }
  }, [resetTest, resetTimer, isResetting]);

  // Alternative simplified version without async/await:
  // const handleRetry = useCallback(() => {
  //   if (isResetting) return;
  //   
  //   setIsResetting(true);
  //   
  //   // Batch state updates for better performance
  //   resetTest();
  //   resetTimer();
  //   
  //   // Reset the flag after state updates are processed
  //   setTimeout(() => setIsResetting(false), 0);
  // }, [resetTest, resetTimer, isResetting]);

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: 'var(--background)' }}
    >
      {/* Hero Section */}
      <div
        className="text-white py-16"
        style={{
          background: `linear-gradient(135deg, var(--gradient-start), var(--gradient-end))`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1
            className="text-4xl md:text-6xl font-bold mb-4 amharic-text"
            style={{ color: 'white' }}
          >
            አማርኛ የመተየብ ፍጥነት ፈተና
          </h1>
          <p
            className="text-xl md:text-2xl mb-2"
            style={{ color: 'var(--primary-light)', opacity: 0.8 }}
          >
            Amharic Typing Speed Test
          </p>
          <p
            className="text-lg mb-8 max-w-3xl mx-auto"
            style={{ color: 'var(--primary-light)' }}
          >
            Practice your Amharic typing skills and improve your speed and accuracy.
            Test yourself with authentic Amharic text samples and track your progress.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/test">
              <Button
                size="lg"
                style={{
                  backgroundColor: 'white',
                  color: 'var(--primary)',
                  border: 'none'
                }}
              >
                Start Full Test
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button
                size="lg"
                variant="outline"
                style={{
                  borderColor: 'white',
                  color: 'white',
                  backgroundColor: 'transparent'
                }}
              >
                View Leaderboard
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Test Section */}
      <div className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="text-3xl font-bold mb-4 amharic-text"
              style={{ color: 'var(--text-primary)' }}
            >
              ፈጣን ፈተና
            </h2>
            <p
              className="text-lg opacity-70 mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
              Quick Test
            </p>
            <p
              className="text-lg"
              style={{ color: 'var(--text-secondary)' }}
            >
              Try a quick 30-second test to get started
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Typing Area */}
            <div className="lg:col-span-2">
              <Card>
                <div className="space-y-6">
                  <div className="text-center">
                    <h3
                      className="text-xl font-semibold mb-2 amharic-text"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      ፈጣን የመተየብ ፈተና
                    </h3>
                    <p
                      className="opacity-70 mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Quick Typing Test
                    </p>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      30 seconds • Medium difficulty
                    </p>
                  </div>

                  <TypingBox
                    state={state}
                    onInput={handleInput}
                    onStart={startTest}
                    disabled={state.isFinished}
                  />

                  {/* Retry Button - Only show when test is finished */}
                  {state.isFinished && (
                    <div className="flex justify-center pt-4">
                      <Button
                        onClick={handleRetry}
                        disabled={isResetting}
                        variant="outline"
                        style={{
                          borderColor: 'var(--primary)',
                          color: 'var(--primary)',
                          opacity: isResetting ? 0.6 : 1
                        }}
                      >
                        {isResetting ? 'Resetting...' : 'Try Again'}
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Timer */}
              <Card>
                <Timer
                  timeLeft={timeLeft}
                  isRunning={isRunning}
                  duration={testConfig.duration}
                />
              </Card>

              {/* Accuracy Meter */}
              <Card>
                <AccuracyMeter state={state} />
              </Card>

              {/* Instructions */}
              <Card>
                <div className="space-y-3">
                  <p
                    className="text-sm opacity-70 mb-3"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    How to Use
                  </p>
                  <ol
                    className="text-sm space-y-2 list-decimal list-inside"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <li>Switch to your Amharic keyboard layout</li>
                    <li>Start typing the text above</li>
                    <li>The timer will start automatically</li>
                    <li>Focus on accuracy over speed</li>
                    <li>Complete the test to see your results</li>
                  </ol>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}