import type { Metadata } from 'next';
import { HeritageJourney } from '@/components/games/heritage/HeritageJourney';
import { gameById } from '@/lib/games/registry';

const game = gameById('heritage-journey');

export const metadata: Metadata = {
  title: game.title,
  description: `${game.englishTitle}: ${game.englishDescription}`,
};

export default function Page() {
  return <HeritageJourney />;
}
