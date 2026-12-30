'use client';

import { useCallback } from 'react';
import { useOptions } from '@/hooks/useOptions';
import { playError, playKey } from '@/lib/sound';

/** Plays the chosen key sound, or the error sound for a wrong letter. */
export function useKeySounds(): (correct: boolean) => void {
  const { keySound, errorSound, volume } = useOptions();
  return useCallback(
    (correct: boolean) => {
      if (!correct && errorSound) playError(volume);
      else playKey(keySound, volume);
    },
    [keySound, errorSound, volume],
  );
}
