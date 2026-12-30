import type { Metadata } from 'next';
import { ProgressDashboard } from '@/components/progress/ProgressDashboard';

export const metadata: Metadata = {
  title: 'እድገት',
  description: 'Your Amharic typing progress: speed and accuracy over time, personal bests, streaks and the letters to practise.',
};

export default function ProgressPage() {
  return <ProgressDashboard />;
}
