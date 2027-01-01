import type { Metadata } from 'next';
import { LeaderboardPage } from '@/components/leaderboard/LeaderboardPage';

export const metadata: Metadata = {
  title: 'የፍጥነት ሰንጠረዥ',
  description: 'Amharic and English typing speed leaderboard: the best 15, 30 and 60 second results at medium and hard, today and of all time.',
};

export default function Page() {
  return <LeaderboardPage />;
}
