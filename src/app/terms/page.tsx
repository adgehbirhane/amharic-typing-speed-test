import type { Metadata } from 'next';
import { TermsContent } from '@/components/legal/TermsContent';

export const metadata: Metadata = {
  title: 'Terms of Use · የአጠቃቀም ደንቦች',
  description: 'The terms for using the Amharic Typing Test: accounts, fair play on leaderboards and live races, content and availability.',
  alternates: { canonical: '/terms' },
};

export default function Page() {
  return <TermsContent />;
}
