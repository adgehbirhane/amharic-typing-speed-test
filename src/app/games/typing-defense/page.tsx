import type { Metadata } from 'next';
import { TypingDefense } from '@/components/games/TypingDefense';
import { gameById } from '@/lib/games/registry';

const game = gameById('typing-defense');

export const metadata: Metadata = {
  title: game.title,
  description: `${game.englishTitle}: an Amharic typing game.`,
};

export default function Page() {
  return <TypingDefense />;
}
