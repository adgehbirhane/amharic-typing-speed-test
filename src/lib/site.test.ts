import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { SITE_HOST, SITE_URL } from './site';

describe('site address', () => {
  it('uses the site’s own domain everywhere', () => {
    expect(SITE_HOST).toBe('typing.belay.et');
    expect(sitemap().every((entry) => entry.url.startsWith(SITE_URL))).toBe(true);
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe('moved pages', () => {
  it('sends the old race address, room links included, to live races under Games', async () => {
    const config = (await import('../../next.config')).default;
    const redirects = await config.redirects!();
    expect(redirects).toContainEqual(expect.objectContaining({ source: '/race', destination: '/games/live-race', permanent: true }));
    // The leaderboard has its own page again.
    expect(redirects.find((r) => r.source === '/leaderboard')).toBeUndefined();
  });
});
