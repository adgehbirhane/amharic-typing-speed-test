import type { Metadata } from 'next';
import { AccountPage } from '@/components/account/AccountPage';

export const metadata: Metadata = {
  title: 'አካውንት',
  description: 'Sign in with Google to keep your Amharic typing progress in sync across your devices.',
};

export default function Page() {
  return <AccountPage />;
}
