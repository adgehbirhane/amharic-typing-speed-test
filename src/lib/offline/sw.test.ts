import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

/** A tiny Cache Storage for running the real worker script in tests. */
function fakeCaches() {
  const stores = new Map<string, Map<string, Response>>();
  const keyOf = (r: string | Request) => {
    const url = new URL(typeof r === 'string' ? r : r.url, 'https://typing.example');
    return url.pathname + url.search;
  };
  const open = async (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name)!;
    return {
      put: async (r: string | Request, res: Response) => void store.set(keyOf(r), res),
      add: async (r: string) => void store.set(keyOf(r), new Response('x')),
      match: async (r: string | Request, opts?: { ignoreSearch?: boolean }) => {
        const key = keyOf(r);
        const hit = store.get(key) ?? (opts?.ignoreSearch ? store.get(key.split('?')[0]) : undefined);
        return hit?.clone();
      },
    };
  };
  return {
    stores,
    api: {
      open,
      match: async (r: string | Request) => {
        for (const name of stores.keys()) {
          const hit = await (await open(name)).match(r);
          if (hit) return hit;
        }
        return undefined;
      },
      keys: async () => [...stores.keys()],
      delete: async (name: string) => stores.delete(name),
    },
  };
}

function loadWorker(fetchImpl: (url: string) => Promise<Response>) {
  const source = fs.readFileSync(path.join(process.cwd(), 'public/sw.js'), 'utf8');
  const caches = fakeCaches();
  const self = {
    __SW_TEST__: true as unknown,
    location: { href: 'https://typing.example/sw.js?v=abc123', origin: 'https://typing.example' },
    registration: { active: null },
    addEventListener: () => {},
    clients: { claim: async () => {}, matchAll: async () => [] },
    skipWaiting: async () => {},
  };
  const context = vm.createContext({
    self,
    caches: caches.api,
    fetch: (input: string | Request) => fetchImpl(typeof input === 'string' ? input : input.url),
    Response,
    Request,
    URL,
    setTimeout,
    Promise,
    Set,
    Map,
  });
  vm.runInContext(source, context);
  return { sw: self.__SW_TEST__ as Record<string, unknown>, caches };
}

/** Every page route in src/app, from the page.tsx files. */
function appPages(): string[] {
  const root = path.join(process.cwd(), 'src/app');
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'page.tsx') {
        const route = '/' + path.relative(root, dir).split(path.sep).join('/');
        out.push(route === '/' ? '/' : route.replace(/\/$/, ''));
      }
    }
  };
  walk(root);
  return out.map((r) => (r === '/.' ? '/' : r));
}

describe('offline service worker', () => {
  it('saves every page of the site (the old /leaderboard address only redirects)', () => {
    const { sw } = loadWorker(async () => new Response(''));
    const pages = appPages().filter((p) => p !== '/leaderboard');
    expect([...(sw.PAGES as string[])].sort()).toEqual(pages.sort());
  });

  it('names its saved copies after the build version', () => {
    const { sw } = loadWorker(async () => new Response(''));
    expect(sw.VERSION).toBe('abc123');
  });

  it('finds the scripts, styles and fonts a page and its stylesheets need', () => {
    const { sw } = loadWorker(async () => new Response(''));
    const html = '<link rel="stylesheet" href="/_next/static/css/a1.css"/><script src="/_next/static/chunks/main-9f.js" async></script><link rel="preload" href="/_next/static/media/abyssinica.p.woff2" as="font"/><img src="/icons/icon-192.png">';
    const urls = (sw.assetUrls as (t: string) => string[])(html);
    expect(urls).toEqual(['/_next/static/css/a1.css', '/_next/static/chunks/main-9f.js', '/_next/static/media/abyssinica.p.woff2', '/icons/icon-192.png']);
    expect((sw.assetUrls as (t: string) => string[])('@font-face{src:url(/_next/static/media/noto.woff2) format("woff2")}')).toEqual(['/_next/static/media/noto.woff2']);
  });

  it('saves pages, their files and the fonts inside stylesheets on install', async () => {
    const { sw, caches } = loadWorker(async (url) => {
      const u = new URL(url, 'https://typing.example');
      if (u.pathname.endsWith('.css')) return new Response('@font-face{src:url(/_next/static/media/font.woff2)}');
      if (u.pathname.startsWith('/_next/') || u.pathname.startsWith('/icons/') || u.pathname.includes('.')) return new Response('file');
      return new Response(`<html><link href="/_next/static/css/site.css"><script src="/_next/static/chunks${u.pathname === '/' ? '/home' : u.pathname}.js"></script></html>`);
    });
    await (sw.precache as () => Promise<void>)();
    const pages = caches.stores.get('amharic-typing-pages-abc123')!;
    const statics = caches.stores.get('amharic-typing-static-abc123')!;
    expect(pages.has('/')).toBe(true);
    expect(pages.has('/games/heritage-journey')).toBe(true);
    expect(statics.has('/_next/static/chunks/games/car-race.js')).toBe(true);
    expect(statics.has('/_next/static/media/font.woff2')).toBe(true);
  });

  it('shows the saved page when the network is down, or a short notice for a page never saved', async () => {
    const { sw, caches } = loadWorker(async () => {
      throw new TypeError('offline');
    });
    const store = await caches.api.open('amharic-typing-pages-abc123');
    await store.put('/lessons', new Response('lessons page'));
    const page = sw.page as (r: Request) => Promise<Response>;
    expect(await (await page(new Request('https://typing.example/lessons?from=nav'))).text()).toBe('lessons page');
    const missing = await page(new Request('https://typing.example/about'));
    expect(missing.status).toBe(503);
    expect(await missing.text()).toContain('offline');
  });
});
