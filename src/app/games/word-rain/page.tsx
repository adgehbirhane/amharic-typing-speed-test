import type { Metadata } from 'next';
import { WordRain } from '@/components/games/WordRain';
import { gameById } from '@/lib/games/registry';

const game = gameById('word-rain');

export const metadata: Metadata = {
  title: game.title,
  description: `${game.englishTitle}: an Amharic typing game.`,
};

export default function Page() {
  return <WordRain />;
}
