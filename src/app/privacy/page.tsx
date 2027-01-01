import type { Metadata } from 'next';
import { PrivacyContent } from '@/components/legal/PrivacyContent';

export const metadata: Metadata = {
  title: 'Privacy Policy · የግላዊነት ፖሊሲ',
  description:
    'What the Amharic Typing Test keeps, why, and how to delete it: on-device results, Google sign-in (name, email, photo), synced progress and leaderboards.',
  alternates: { canonical: '/privacy' },
};

export default function Page() {
  return <PrivacyContent />;
}
