'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Icon } from '@/components/icons/Icon';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    readyTitle: 'ያለ ኢንተርኔትም ይሠራል',
    readyText: 'ጣቢያው በዚህ መሣሪያ ተቀምጧል። ከኢንተርኔት ውጪ ሆነውም መለማመድ ይችላሉ።',
    updateTitle: 'አዲስ ስሪት ደርሷል',
    updateText: 'የቅርብ ጊዜውን ለማግኘት ገጹን እንደገና ይጫኑ።',
    reload: 'እንደገና ጫን',
    later: 'በኋላ',
    close: 'ዝጋ',
  },
  {
    loc: 'en',
    readyTitle: 'Works offline now',
    readyText: 'The site is saved on this device, so you can keep practising without the internet.',
    updateTitle: 'A new version is ready',
    updateText: 'Reload to get the latest changes.',
    reload: 'Reload',
    later: 'Later',
    close: 'Close',
  },
);

const READY_SEEN = 'amharic-typing-offline-ready-seen';

/** The worker's address carries the build's version, so each new release installs on its own. */
export function workerUrl(version = process.env.NEXT_PUBLIC_APP_VERSION ?? 'dev'): string {
  return `/sw.js?v=${encodeURIComponent(version)}`;
}

/** Loads the heavier parts (the 3D game) in the background once, so they are saved for offline use too. */
function warmUp() {
  const n = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  if (n.connection?.saveData || /2g/.test(n.connection?.effectiveType ?? '')) return;
  const run = () => void import('@/components/games/heritage/HeritageScene').catch(() => {});
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(run, { timeout: 10000 });
  else window.setTimeout(run, 4000);
}

/**
 * Registers the service worker in production builds. It tells the person once that the
 * site now works offline, and offers a reload when a new version has been downloaded.
 */
export function ServiceWorker() {
  const T = useText(TEXT);
  const [notice, setNotice] = useState<'ready' | 'update' | null>(null);
  const waiting = useRef<ServiceWorker | null>(null);
  const reloading = useRef(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;

    const offerUpdate = (worker: ServiceWorker | null) => {
      if (!worker || !sw.controller) return;
      waiting.current = worker;
      setNotice('update');
    };
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== 'offline-ready') return;
      try {
        if (window.localStorage.getItem(READY_SEEN)) return;
        window.localStorage.setItem(READY_SEEN, '1');
      } catch {
        return;
      }
      setNotice((n) => n ?? 'ready');
    };
    const onControllerChange = () => {
      if (!reloading.current) return;
      window.location.reload();
    };
    sw.addEventListener('message', onMessage);
    sw.addEventListener('controllerchange', onControllerChange);

    const register = () => {
      sw.register(workerUrl(), { updateViaCache: 'none' })
        .then((registration) => {
          offerUpdate(registration.waiting);
          registration.addEventListener('updatefound', () => {
            const installing = registration.installing;
            installing?.addEventListener('statechange', () => {
              if (installing.state === 'installed') offerUpdate(installing);
            });
          });
          // Check for a new version when the person comes back to the tab.
          const check = () => document.visibilityState === 'visible' && registration.update().catch(() => {});
          document.addEventListener('visibilitychange', check);
          return sw.ready;
        })
        .then((registration) => {
          const urls = performance.getEntriesByType('resource').map((e) => e.name);
          registration.active?.postMessage({ type: 'cache-urls', urls });
          warmUp();
        })
        .catch(() => {
          // No offline support in this browser: the site still works online.
        });
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
    return () => {
      sw.removeEventListener('message', onMessage);
      sw.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  useEffect(() => {
    if (notice !== 'ready') return;
    const id = window.setTimeout(() => setNotice(null), 7000);
    return () => window.clearTimeout(id);
  }, [notice]);

  if (!notice) return null;
  const update = notice === 'update';
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:justify-start sm:pl-6" aria-live="polite">
      <div className="toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-main/40 bg-sub-alt p-3 shadow-lg" role="status" data-testid={update ? 'update-toast' : 'offline-ready-toast'}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-main/15 text-main">
          <Icon name={update ? 'zap' : 'check'} size={22} motion="enter" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-text">{update ? T.updateTitle : T.readyTitle}</p>
          <p className="text-sm text-sub">{update ? T.updateText : T.readyText}</p>
          {update && (
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className="btn-primary px-3 py-1 text-sm"
                onClick={() => {
                  reloading.current = true;
                  if (waiting.current) waiting.current.postMessage({ type: 'skip-waiting' });
                  else window.location.reload();
                }}
              >
                {T.reload}
              </button>
              <button type="button" className="btn-secondary px-3 py-1 text-sm" onClick={() => setNotice(null)}>
                {T.later}
              </button>
            </div>
          )}
        </div>
        {!update && (
          <button type="button" onClick={() => setNotice(null)} className="text-sub hover:text-text" aria-label={T.close}>
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
