import type { Metadata } from 'next';
import { LiveRace } from '@/components/race/LiveRace';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata: Metadata = {
  title: 'የቀጥታ ውድድር',
  description: 'Race other people live in Amharic typing: quick races or a private room with friends.',
};

export default function RacePage() {
  return (
    <div className="page page-gutter">
      <PageHeader icon="swords" title="የቀጥታ ውድድር" subtitle="ሁሉም ተወዳዳሪ አንድ አይነት አንቀጽ ይተይባል። መጀመሪያ የጨረሰ ያሸንፋል።" />
      <LiveRace />
    </div>
  );
}
