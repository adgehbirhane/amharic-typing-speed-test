import type { Metadata } from 'next';
import { AboutContent } from '@/components/about/AboutContent';

export const metadata: Metadata = {
  title: 'ስለ ፈተናው',
  description: 'How the Amharic typing test works, how speed and accuracy are calculated, and how to type Amharic on any keyboard.',
};

export default function AboutPage() {
  return <AboutContent />;
}
