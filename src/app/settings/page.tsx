import type { Metadata } from 'next';
import { SettingsPage } from '@/components/settings/SettingsPage';

export const metadata: Metadata = {
  title: 'ቅንብሮች',
  description: 'Key sounds, caret style, text size, font and keyboard settings for the Amharic typing test.',
};

export default function Page() {
  return <SettingsPage />;
}
