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
