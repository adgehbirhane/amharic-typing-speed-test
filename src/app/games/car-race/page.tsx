import type { Metadata } from 'next';
import { CarRace } from '@/components/games/CarRace';
import { gameById } from '@/lib/games/registry';

const game = gameById('car-race');

export const metadata: Metadata = {
  title: game.title,
  description: `${game.englishTitle}: an Amharic typing game.`,
};

export default function Page() {
  return <CarRace />;
}
