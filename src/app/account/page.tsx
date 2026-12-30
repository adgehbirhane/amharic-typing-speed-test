import type { Metadata } from 'next';
import { AccountPage } from '@/components/account/AccountPage';

export const metadata: Metadata = {
  title: 'አካውንት',
  description: 'Sign in with an email link to keep your Amharic typing progress in sync across devices.',
};

export default function Page() {
  return <AccountPage />;
}
