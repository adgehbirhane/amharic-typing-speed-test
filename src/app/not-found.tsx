'use client';

import Link from 'next/link';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    title: 'ገጹ አልተገኘም',
    sub: 'Page not found',
    start: 'መተየብ ጀምር',
  },
  {
    title: 'Page not found',
    sub: 'The page you opened does not exist.',
    start: 'Start typing',
  },
);


export default function NotFound() {
  const T = useText(TEXT);
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-8">
      <div className="w-full max-w-md text-center">
        <p className="text-6xl font-bold text-error">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-main">{T.title}</h1>
        <p className="mt-2 text-sub">{T.sub}</p>
        <Link href="/" className="btn-primary mt-6">
          {T.start}
        </Link>
      </div>
    </div>
  );
}
