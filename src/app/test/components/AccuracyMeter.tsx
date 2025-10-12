'use client';

import React from 'react';
import { TypingTestState } from '@/types/typing';
import { calculateAccuracy } from '@/utils/formatTime';

interface AccuracyMeterProps {
  state: TypingTestState;
}

export function AccuracyMeter({ state }: AccuracyMeterProps) {
  const accuracy = state.totalCharacters > 0 
    ? calculateAccuracy(state.totalCharacters, state.errors)
    : 100;

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 95) return { color: 'var(--success)', backgroundColor: 'var(--success-bg)' };
    if (accuracy >= 85) return { color: 'var(--warning)', backgroundColor: 'var(--warning-bg)' };
    return { color: 'var(--error)', backgroundColor: 'var(--error-bg)' };
  };

  const getAccuracyLabel = (accuracy: number) => {
    if (accuracy >= 95) return 'Excellent';
    if (accuracy >= 85) return 'Good';
    if (accuracy >= 70) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span 
          className="text-sm font-medium"
          style={{ color: 'var(--text-primary)' }}
        >
          Accuracy
        </span>
        <span 
          className="text-sm font-medium px-2 py-1 rounded-full"
          style={getAccuracyColor(accuracy)}
        >
          {getAccuracyLabel(accuracy)}
        </span>
      </div>
      
      <div className="relative">
        <div 
          className="w-full rounded-full h-4"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div 
            className="h-4 rounded-full transition-all duration-300"
            style={{ 
              width: `${accuracy}%`,
              backgroundColor: accuracy >= 95 
                ? 'var(--success)' 
                : accuracy >= 85 
                ? 'var(--warning)' 
                : 'var(--error)'
            }}
          />
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <span 
            className="text-sm font-bold text-white drop-shadow-sm"
            style={{ color: 'white' }}
          >
            {accuracy}%
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="text-center">
          <div 
            className="text-lg font-bold"
            style={{ color: 'var(--success)' }}
          >
            {state.correctCharacters}
          </div>
          <div style={{ color: 'var(--text-muted)' }}>
            Correct
          </div>
        </div>
        <div className="text-center">
          <div 
            className="text-lg font-bold"
            style={{ color: 'var(--error)' }}
          >
            {state.errors}
          </div>
          <div style={{ color: 'var(--text-muted)' }}>
            Errors
          </div>
        </div>
      </div>
    </div>
  );
}
