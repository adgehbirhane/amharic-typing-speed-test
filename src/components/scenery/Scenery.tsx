'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOptionalTheme } from '@/components/ThemeProvider';
import { useOptions } from '@/hooks/useOptions';
import { DanakilScene, LalibelaScene, MeskelScene, NetelaScene, SimienScene, TanaScene, TiletScene, VIEW_H, VIEW_W, type SceneProps } from './scenes';

/** The heritage themes and the scene each one shows. Other themes show none. */
export const SCENES: Record<string, { scene: (props: SceneProps) => React.ReactElement; am: string; en: string }> = {
  tilet: { scene: TiletScene, am: 'የጥለት ጥልፍ', en: 'A woven tilet border' },
  netela: { scene: NetelaScene, am: 'የነጠላ ጥለትና ዘርፍ', en: 'A netela border and fringe' },
  simien: { scene: SimienScene, am: 'የሰሜን ተራሮች ገደል', en: 'The Simien escarpment' },
  danakil: { scene: DanakilScene, am: 'የዳናኪል የጨው ሜዳና ግመሎች', en: 'Danakil salt flats and a camel caravan' },
  lalibela: { scene: LalibelaScene, am: 'ቤተ ጊዮርጊስ ከላይ ሲታይ', en: 'Bete Giyorgis seen from above' },
  tana: { scene: TanaScene, am: 'በጣና ሐይቅ ላይ ታንኳዎች', en: 'Papyrus tankwa boats on Lake Tana' },
  meskel: { scene: MeskelScene, am: 'የመስቀል ደመራ', en: 'The Meskel Demera bonfire' },
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return;
    setReduced(media.matches);
    const onChange = () => setReduced(media.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

/**
 * The heritage scene for the current theme, as a quiet band along the bottom of the page.
 * It sits behind everything, never takes clicks or focus, and moves gently with progress.
 * Off when the person turns scenery off in settings or the theme has no scene.
 */
export function Scenery({ progress, done = false }: { progress: number; done?: boolean }) {
  const themeId = useOptionalTheme()?.themeId;
  const { scenery } = useOptions();
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const entry = themeId ? SCENES[themeId] : undefined;
  if (!mounted || !scenery || !entry) return null;
  const Scene = entry.scene;
  // With reduced motion the scene stays still, fully drawn.
  const p = reduced ? 1 : Math.min(1, Math.max(0, progress));
  const shownDone = reduced || done;

  return createPortal(
    <div className="scenery" aria-hidden="true" data-testid="scenery" data-scene={themeId} style={{ opacity: shownDone ? 1 : 0.7 + 0.3 * p }}>
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="xMidYMax slice" focusable="false">
        <Scene p={p} done={shownDone} />
      </svg>
    </div>,
    document.body,
  );
}
