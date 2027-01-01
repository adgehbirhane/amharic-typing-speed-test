/*
 * Service worker for አማርኛን እንጻፍ.
 *
 * After the first visit the whole site works offline: every page and the files it needs
 * are saved when this worker installs. A new version installs in the background and waits;
 * the page offers a reload, so nobody is switched to new code in the middle of a test.
 * It also shows the daily reminder notifications.
 */
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const PREFIX = 'amharic-typing-';
const PAGE_CACHE = `${PREFIX}pages-${VERSION}`;
const STATIC_CACHE = `${PREFIX}static-${VERSION}`;

/** Every page of the site. A test checks this against the pages in src/app. */
const PAGES = [
  '/',
  '/start',
  '/lessons',
  '/practice',
  '/daily',
  '/games',
  '/games/heritage-journey',
  '/games/live-race',
  '/games/car-race',
  '/games/word-rain',
  '/games/balloon-pop',
  '/games/typing-defense',
  '/custom',
  '/keyboard',
  '/progress',
  '/leaderboard',
  '/settings',
  '/account',
  '/about',
  '/privacy',
  '/terms',
];

/** A slow network counts as offline after this long, so the saved page shows instead. */
const NETWORK_TIMEOUT_MS = 3500;

function isStatic(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/fonts/') ||
    /\.(png|svg|ico|webp|jpg|woff2?|ttf)$/.test(url.pathname)
  );
}

/** The built files a page or stylesheet refers to: scripts, styles and fonts. */
function assetUrls(text) {
  const found = new Set();
  const pattern = /\/(?:_next\/static|icons|fonts)\/[^"'\s()\\<>]+/g;
  let match;
  while ((match = pattern.exec(text))) found.add(match[0].replace(/&amp;/g, '&'));
  return [...found];
}

/** Saves every page and everything it needs. A page that fails to load is skipped. */
async function precache() {
  const pages = await caches.open(PAGE_CACHE);
  const statics = await caches.open(STATIC_CACHE);
  const assets = new Set(['/manifest.webmanifest', '/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png']);
  await Promise.all(
    PAGES.map(async (path) => {
      try {
        const response = await fetch(path, { cache: 'no-cache', credentials: 'same-origin' });
        if (!response.ok || response.redirected) return;
        await pages.put(path, response.clone());
        for (const url of assetUrls(await response.text())) assets.add(url);
      } catch {
        // Offline during install: this page is saved on the next visit instead.
      }
    }),
  );
  // Stylesheets point at the font files, so read them for more files to save.
  const styles = [...assets].filter((u) => u.endsWith('.css'));
  await Promise.all(
    styles.map(async (url) => {
      try {
        const response = await fetch(url);
        if (!response.ok) return;
        await statics.put(url, response.clone());
        for (const font of assetUrls(await response.text())) assets.add(font);
      } catch {
        // Skipped; it is saved when a page uses it.
      }
    }),
  );
  await Promise.all(
    [...assets].map(async (url) => {
      if (await statics.match(url)) return;
      try {
        const response = await fetch(url);
        if (response.ok) await (isStatic(new URL(url, self.location.origin)) ? statics : pages).put(url, response);
      } catch {
        // Skipped; it is saved when a page uses it.
      }
    }),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precache().then(() => {
      // The very first worker starts at once; later versions wait for the page to say so.
      if (!self.registration.active) return self.skipWaiting();
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== PAGE_CACHE && k !== STATIC_CACHE).map((k) => caches.delete(k))))
      // Older versions used names without the prefix.
      .then(() => caches.keys())
      .then((keys) => Promise.all(keys.filter((k) => /^(static|pages)-v\d+$/.test(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((windows) => windows.forEach((w) => w.postMessage({ type: 'offline-ready', version: VERSION }))),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

/** The saved copy of a page: the page itself, then the home page, then a small notice. */
async function savedPage(request) {
  const url = new URL(request.url);
  const cache = await caches.open(PAGE_CACHE);
  const hit = (await cache.match(url.pathname)) || (await cache.match(request, { ignoreSearch: true })) || (await cache.match('/'));
  if (hit) return hit;
  return new Response(
    '<!doctype html><html lang="am"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title>' +
      '<body style="font-family:system-ui,sans-serif;background:#181c22;color:#e8eaed;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:1rem">' +
      '<div><h1 style="font-size:1.25rem">ከኢንተርኔት ጋር አልተገናኙም · You are offline</h1><p style="color:#9aa3ad">ይህ ገጽ ገና አልተቀመጠም። ሲገናኙ እንደገና ይሞክሩ። · This page is not saved yet. Try again when you are back online.</p></div></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

async function page(request) {
  try {
    const response = await Promise.race([fetch(request), timeout(NETWORK_TIMEOUT_MS)]);
    if (response.ok && !response.redirected) {
      const copy = response.clone();
      caches.open(PAGE_CACHE).then((cache) => cache.put(new URL(request.url).pathname, copy));
    }
    return response;
  } catch {
    return savedPage(request);
  }
}

async function staticFile(request) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(request, { ignoreSearch: request.url.includes('/_next/static/') });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

/** Small files that may change between versions (the manifest): saved copy now, fresh copy for next time. */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(PAGE_CACHE);
  const hit = await cache.match(request);
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => hit || Response.error());
  return hit || fresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only this site's own files: shared leaderboards, races and accounts go straight to the network.
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;

  if (request.mode === 'navigate') {
    event.respondWith(page(request));
    return;
  }
  // In-app navigation data. Offline, failing makes Next.js load the saved page instead.
  if (request.headers.get('RSC') === '1' || url.searchParams.has('_rsc')) {
    event.respondWith(fetch(request).catch(() => Response.error()));
    return;
  }
  if (isStatic(url)) {
    event.respondWith(staticFile(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  // The page's "Reload" button: start the waiting version now.
  if (data.type === 'skip-waiting') {
    self.skipWaiting();
    return;
  }
  // Files the page loaded before this worker took over, so they work offline too.
  if (data.type === 'cache-urls' && Array.isArray(data.urls)) {
    event.waitUntil(
      caches.open(STATIC_CACHE).then((cache) =>
        Promise.all(
          data.urls
            .filter((u) => {
              try {
                const url = new URL(u, self.location.origin);
                return url.origin === self.location.origin && isStatic(url);
              } catch {
                return false;
              }
            })
            .map((u) => cache.match(u).then((hit) => hit || cache.add(u).catch(() => undefined))),
        ),
      ),
    );
  }
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'አማርኛን እንጻፍ';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || 'የዛሬው ዕለታዊ ፈተና ዝግጁ ነው። ተከታታይ ቀናትዎን ይጠብቁ።',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'daily-reminder',
      data: { url: data.url || '/daily' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/daily';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      for (const w of windows) {
        if (new URL(w.url).origin === self.location.origin) {
          w.navigate(target);
          return w.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});

// For tests.
if (self.__SW_TEST__) self.__SW_TEST__ = { PAGES, VERSION, isStatic, assetUrls, savedPage, page, precache };
