import type { Metadata } from 'next';
import { Onboarding } from '@/components/onboarding/Onboarding';

export const metadata: Metadata = {
  title: 'እንጀምር',
  description: 'Set up in a minute: choose how you type Amharic, measure your starting speed and pick a daily goal.',
};

export default function StartPage() {
  return <Onboarding />;
}
