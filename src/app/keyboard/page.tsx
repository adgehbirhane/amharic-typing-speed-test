import type { Metadata } from 'next';
import { KeyboardGuide } from '@/components/keyboard/KeyboardGuide';

export const metadata: Metadata = {
  title: 'የአማርኛ ኪቦርድ',
  description: 'Type Amharic with any keyboard: the built-in Amharic keyboard and a full key guide for every fidel.',
};

export default function KeyboardPage() {
  return <KeyboardGuide />;
}
