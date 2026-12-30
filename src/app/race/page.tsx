import type { Metadata } from 'next';
import { LiveRace } from '@/components/race/LiveRace';

export const metadata: Metadata = {
  title: 'የቀጥታ ውድድር',
  description: 'Race other people live in Amharic typing: quick races or a private room with friends.',
};

export default function RacePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-4 sm:px-8 sm:pt-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold text-main">የቀጥታ ውድድር</h1>
        <p className="mt-2 text-sm text-sub">ሁሉም ተወዳዳሪ አንድ አይነት አንቀጽ ይተይባል። መጀመሪያ የጨረሰ ያሸንፋል።</p>
      </div>
      <LiveRace />
    </div>
  );
}
