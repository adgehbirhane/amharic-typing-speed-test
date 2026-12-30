import type { Metadata } from 'next';
import { WeakLetterPractice } from '@/components/progress/WeakLetterPractice';

export const metadata: Metadata = {
  title: 'የደካማ ፊደላት ልምምድ',
  description: 'Practice built around the Amharic letters you miss most.',
};

export default function PracticePage() {
  return <WeakLetterPractice />;
}
