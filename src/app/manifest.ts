import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'አማርኛን እንጻፍ · Amharic Typing Test',
    short_name: 'አማርኛን እንጻፍ',
    description: 'Learn and practise Amharic typing: tests, lessons, games and a daily challenge.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#323437',
    theme_color: '#323437',
    lang: 'am',
    categories: ['education', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'ዕለታዊ ፈተና', short_name: 'ዕለታዊ', url: '/daily' },
      { name: 'የፊደል ትምህርት', short_name: 'ትምህርት', url: '/lessons' },
      { name: 'ጨዋታዎች', url: '/games' },
    ],
  };
}
