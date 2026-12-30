'use client';

import { useEffect } from 'react';

/** Registers the service worker (offline use and reminders) in production builds. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then((registration) => {
          const urls = performance.getEntriesByType('resource').map((e) => e.name);
          registration.active?.postMessage({ type: 'cache-urls', urls });
        })
        .catch(() => {
          // No offline support in this browser: the site still works online.
        });
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }, []);
  return null;
}
