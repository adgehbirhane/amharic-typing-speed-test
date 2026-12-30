import type { Metadata } from 'next';
import { DailyChallenge } from '@/components/progress/DailyChallenge';

export const metadata: Metadata = {
  title: 'ዕለታዊ ፈተና',
  description: 'The daily Amharic typing challenge: the same passage for everyone today. Share your result.',
};

export default function DailyPage() {
  return <DailyChallenge />;
}
