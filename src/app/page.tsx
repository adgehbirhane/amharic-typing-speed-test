'use client';

import React, { useState, useEffect } from 'react';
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

  const handleRetry = () => {
    resetTest();
    resetTimer();
  };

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

      {/* Features Section */}
      <div
        className="py-16"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="text-3xl font-bold mb-4 amharic-text"
              style={{ color: 'var(--text-primary)' }}
            >
              ለምን የእኛን የመተየብ ፈተና ይመርጣሉ?
            </h2>
            <p
              className="text-lg opacity-70 mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
              Why Choose Our Typing Test?
            </p>
            <p
              className="text-lg"
              style={{ color: 'var(--text-secondary)' }}
            >
              Designed specifically for Amharic language learners and typists
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'var(--accent-bg)' }}
              >
                <span className="text-2xl">📝</span>
              </div>
              <h3
                className="text-xl font-semibold mb-2 amharic-text"
                style={{ color: 'var(--text-primary)' }}
              >
                እውነተኛ ይዘት
              </h3>
              <p
                className="text-sm opacity-70 mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Authentic Content
              </p>
              <p style={{ color: 'var(--text-secondary)' }}>
                Real Amharic text samples from various categories including literature, news, and everyday conversations.
              </p>
            </div>

            <div className="text-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'var(--accent-bg)' }}
              >
                <span className="text-2xl">⚡</span>
              </div>
              <h3
                className="text-xl font-semibold mb-2 amharic-text"
                style={{ color: 'var(--text-primary)' }}
              >
                በቀጥታ ምላሽ
              </h3>
              <p
                className="text-sm opacity-70 mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Real-time Feedback
              </p>
              <p style={{ color: 'var(--text-secondary)' }}>
                Get instant feedback on your typing speed, accuracy, and errors as you type.
              </p>
            </div>

            <div className="text-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'var(--accent-bg)' }}
              >
                <span className="text-2xl">📊</span>
              </div>
              <h3
                className="text-xl font-semibold mb-2 amharic-text"
                style={{ color: 'var(--text-primary)' }}
              >
                የሂደት መከታተል
              </h3>
              <p
                className="text-sm opacity-70 mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Progress Tracking
              </p>
              <p style={{ color: 'var(--text-secondary)' }}>
                Track your improvement over time with detailed statistics and performance history.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
