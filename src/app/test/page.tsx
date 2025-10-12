'use client';

import React, { useState, useEffect } from 'react';
import { useTypingLogic } from '@/hooks/useTypingLogic';
import { useTimer } from '@/hooks/useTimer';
import { useUserPreferences } from '@/hooks/useLocalStorage';
import { TypingBox } from './components/TypingBox';
import { Timer } from './components/Timer';
import { AccuracyMeter } from './components/AccuracyMeter';
import { ResultCard } from './components/ResultCard';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { TEST_CONFIG } from '@/lib/constants';
import { saveTypingResult } from '@/utils/storageHelpers';

export default function TypingTestPage() {
  const [preferences] = useUserPreferences();
  const [testConfig, setTestConfig] = useState({
    duration: preferences.duration,
    difficulty: preferences.difficulty,
    textLength: TEST_CONFIG.defaultTextLength,
  });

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

  // Save result when test completes
  useEffect(() => {
    if (result) {
      saveTypingResult(result);
    }
  }, [result]);

  const handleRetry = () => {
    resetTest();
    resetTimer();
  };

  const handleNewTest = () => {
    resetTest();
    resetTimer();
  };

  const handleConfigChange = (key: string, value: any) => {
    setTestConfig(prev => ({ ...prev, [key]: value }));
  };

  if (state.isFinished && result) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <ResultCard
            result={result}
            onRetry={handleRetry}
            onNewTest={handleNewTest}
          />
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-8"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Typing Area */}
          <div className="lg:col-span-2">
            <Card>
                <div className="space-y-6">
                  <div className="text-center">
                    <h1 
                      className="text-2xl font-bold mb-2 amharic-text"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      አማርኛ የመተየብ ፍጥነት ፈተና
                    </h1>
                    <p 
                      className="opacity-70"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Amharic Typing Speed Test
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

            {/* Test Configuration */}
            {!state.isStarted && (
              <Card>
                <div className="space-y-4">
                  <h3 
                    className="text-lg font-semibold amharic-text"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    የፈተና ቅንብሮች
                  </h3>
                  <p 
                    className="text-sm opacity-70 mb-3"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Test Settings
                  </p>
                  
                  <div className="space-y-3">
                    <div>
                      <label 
                        className="block text-sm font-medium mb-1"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Duration
                      </label>
                      <select
                        value={testConfig.duration}
                        onChange={(e) => handleConfigChange('duration', parseInt(e.target.value))}
                        className="w-full p-2 rounded-md"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--card-bg)',
                          color: 'var(--text-primary)',
                          borderWidth: '1px',
                          borderStyle: 'solid'
                        }}
                      >
                        <option value={30}>30 seconds</option>
                        <option value={60}>1 minute</option>
                        <option value={120}>2 minutes</option>
                      </select>
                    </div>

                    <div>
                      <label 
                        className="block text-sm font-medium mb-1"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Difficulty
                      </label>
                      <select
                        value={testConfig.difficulty}
                        onChange={(e) => handleConfigChange('difficulty', e.target.value)}
                        className="w-full p-2 rounded-md"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--card-bg)',
                          color: 'var(--text-primary)',
                          borderWidth: '1px',
                          borderStyle: 'solid'
                        }}
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Instructions */}
            <Card>
                <div className="space-y-3">
                  <h3 
                    className="text-lg font-semibold amharic-text"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    ምክሮች
                  </h3>
                  <p 
                    className="text-sm opacity-70 mb-3"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Tips
                  </p>
                <ul 
                  className="text-sm space-y-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <li>• Use your Amharic keyboard layout</li>
                  <li>• Focus on accuracy over speed</li>
                  <li>• Don't look at the keyboard</li>
                  <li>• Practice regularly to improve</li>
                  <li>• Take breaks between tests</li>
                </ul>
                </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
