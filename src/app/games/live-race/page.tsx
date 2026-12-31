import type { Metadata } from 'next';
import { LiveRace } from '@/components/race/LiveRace';
import { PageHeader } from '@/components/layout/PageHeader';
import { BackToGames } from '@/components/games/BackToGames';

export const metadata: Metadata = {
  title: 'የቀጥታ ውድድር',
  description: 'Race other people live in Amharic typing: quick races or a private room with friends.',
};

export default function LiveRacePage() {
  return (
    <div className="page page-gutter">
      <PageHeader icon="swords" titleKey="page.race" subtitleKey="page.raceSub" actions={<BackToGames />} />
      <LiveRace />
    </div>
  );
}
