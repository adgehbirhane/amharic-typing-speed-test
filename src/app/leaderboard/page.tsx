import type { Metadata } from 'next';
import { ResultsBoard } from '@/components/ResultsBoard';

export const metadata: Metadata = {
  title: 'ውጤቶች',
  description: 'Your best Amharic typing test results, saved on this device.',
};

export default function LeaderboardPage() {
  return <ResultsBoard />;
}
