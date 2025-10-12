'use client';

import React from 'react';
import { formatCountdown } from '@/utils/formatTime';

interface TimerProps {
  timeLeft: number;
  isRunning: boolean;
  duration: number;
}

export function Timer({ timeLeft, isRunning, duration }: TimerProps) {
  const progress = ((duration * 1000 - timeLeft) / (duration * 1000)) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span 
          className="text-sm font-medium"
          style={{ color: 'var(--text-primary)' }}
        >
          Time Remaining
        </span>
        <span 
          className="text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          {isRunning ? 'Running' : 'Paused'}
        </span>
      </div>
      
      <div className="relative">
        <div 
          className="w-full rounded-full h-3"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div 
            className="h-3 rounded-full transition-all duration-100"
            style={{ 
              width: `${progress}%`,
              backgroundColor: timeLeft > duration * 1000 * 0.3 
                ? 'var(--success)' 
                : timeLeft > duration * 1000 * 0.1 
                ? 'var(--warning)' 
                : 'var(--error)'
            }}
          />
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <span 
            className="text-xs font-bold text-white drop-shadow-sm"
            style={{ color: 'white' }}
          >
            {formatCountdown(timeLeft)}
          </span>
        </div>
      </div>
      
      <div className="text-center">
        <span 
          className="text-2xl font-mono font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {formatCountdown(timeLeft)}
        </span>
      </div>
    </div>
  );
}
