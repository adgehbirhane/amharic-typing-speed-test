'use client';

import React from 'react';
import { TypingResult } from '@/types/typing';
import { getPerformanceLevel } from '@/utils/formatTime';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';

interface ResultCardProps {
  result: TypingResult;
  onRetry: () => void;
  onNewTest: () => void;
}

export function ResultCard({ result, onRetry, onNewTest }: ResultCardProps) {
  const performanceLevel = getPerformanceLevel(result.wpm, result.accuracy);
  
  const getPerformanceColor = (level: string) => {
    switch (level) {
      case 'Expert': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20';
      case 'Advanced': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20';
      case 'Intermediate': return 'text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getPerformanceMessage = (level: string) => {
    switch (level) {
      case 'Expert': return 'Outstanding! You have excellent Amharic typing skills.';
      case 'Advanced': return 'Great job! You have strong Amharic typing abilities.';
      case 'Intermediate': return 'Good work! Keep practicing to improve further.';
      default: return 'Keep practicing! Regular practice will help you improve.';
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="text-center space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 amharic-text">
            ፈተና ተጠናቋል!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 opacity-70 mb-1">
            Test Complete!
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            Here are your typing results
          </p>
        </div>

        {/* Performance Level */}
        <div className={`inline-block px-4 py-2 rounded-full text-lg font-semibold ${getPerformanceColor(performanceLevel)}`}>
          {performanceLevel} Level
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-3xl font-bold text-emerald-600">
              {result.wpm}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Words Per Minute
            </div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-3xl font-bold text-emerald-600">
              {result.accuracy}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Accuracy
            </div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-3xl font-bold text-emerald-600">
              {result.correctCharacters}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Correct Characters
            </div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-3xl font-bold text-red-600">
              {result.errors}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Errors
            </div>
          </div>
        </div>

        {/* Performance Message */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-gray-700 dark:text-gray-300">
            {getPerformanceMessage(performanceLevel)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onRetry} variant="primary">
            Try Again
          </Button>
          <Button onClick={onNewTest} variant="outline">
            New Test
          </Button>
        </div>

        {/* Additional Info */}
        <div className="text-xs text-gray-500 dark:text-gray-400">
          <p>Time: {Math.round(result.timeElapsed / 1000)} seconds</p>
          <p>Characters typed: {result.totalCharacters}</p>
        </div>
      </div>
    </Card>
  );
}
