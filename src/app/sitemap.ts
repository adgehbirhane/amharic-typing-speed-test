import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const PAGES = ['', '/lessons', '/daily', '/leaderboard', '/games', '/games/live-race', '/games/heritage-journey', '/games/car-race', '/games/word-rain', '/games/balloon-pop', '/games/typing-defense', '/custom', '/keyboard', '/about', '/privacy', '/terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '/daily' || path === '/leaderboard' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.7,
  }));
}
