'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };

/**
 * Fills the screen with an element, using the browser's fullscreen where it has one and a
 * fixed full-window view where it does not (such as Safari on iPhone).
 */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);
  /** 'native' when the browser's fullscreen is on, 'window' for the full-window view. */
  const [mode, setMode] = useState<'native' | 'window' | null>(null);
  const native = useRef(false);

  useEffect(() => {
    const doc = document as FullscreenDocument;
    const onChange = () => {
      const current = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      if (native.current && !current) {
        native.current = false;
        setActive(false);
        setMode(null);
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  // The full-window view keeps the page behind it from scrolling.
  useEffect(() => {
    if (!active || native.current) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, [active]);

  const enter = useCallback(async () => {
    const el = ref.current as FullscreenElement | null;
    if (!el) return;
    const request = el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen?.bind(el);
    if (request) {
      try {
        await request();
        native.current = true;
        setActive(true);
        setMode('native');
        return;
      } catch {
        // Refused (for example inside a frame): use the full-window view instead.
      }
    }
    native.current = false;
    setActive(true);
    setMode('window');
  }, [ref]);

  const exit = useCallback(async () => {
    const doc = document as FullscreenDocument;
    if (native.current && (doc.fullscreenElement ?? doc.webkitFullscreenElement)) {
      try {
        await (doc.exitFullscreen?.bind(doc) ?? doc.webkitExitFullscreen?.bind(doc))?.();
      } catch {
        // Already left.
      }
    }
    native.current = false;
    setActive(false);
    setMode(null);
  }, []);

  const toggle = useCallback(() => (active ? exit() : enter()), [active, enter, exit]);

  return { active, mode, enter, exit, toggle };
}
