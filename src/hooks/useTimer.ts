'use client';

import { useState, useEffect, useCallback } from 'react';

export function useTimer(duration: number, isActive: boolean, onFinish?: () => void) {
  const [timeLeft, setTimeLeft] = useState(duration * 1000);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    // Don't run timer if not in browser environment
    if (typeof window === 'undefined') return;

    let interval: NodeJS.Timeout;

    if (isActive && isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 100;
          if (newTime <= 0) {
            setIsRunning(false);
            onFinish?.();
            return 0;
          }
          return newTime;
        });
      }, 100);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, isRunning, timeLeft, onFinish]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setTimeLeft(duration * 1000);
    setIsRunning(false);
  }, [duration]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setTimeLeft(0);
  }, []);

  return {
    timeLeft,
    isRunning,
    start,
    pause,
    reset,
    stop,
  };
}