import type { Metadata } from 'next';
import { BalloonPop } from '@/components/games/BalloonPop';
import { gameById } from '@/lib/games/registry';

const game = gameById('balloon-pop');

export const metadata: Metadata = {
  title: game.title,
  description: `${game.englishTitle}: an Amharic typing game.`,
};

export default function Page() {
  return <BalloonPop />;
}
