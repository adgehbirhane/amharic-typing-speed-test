import type { Metadata } from 'next';
import { GamesHub } from '@/components/games/GamesHub';

export const metadata: Metadata = {
  title: 'ጨዋታዎች',
  description: 'Amharic typing games: car race, word rain, balloon pop and typing defense.',
};

export default function GamesPage() {
  return <GamesHub />;
}
