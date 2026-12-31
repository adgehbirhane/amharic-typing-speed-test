'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    title: 'ስህተት ተከስቷል',
    sub: 'Something went wrong. Please try again.',
    retry: 'እንደገና ሞክር',
    home: 'ወደ መነሻ',
  },
  {
    title: 'Something went wrong',
    sub: 'Please try again.',
    retry: 'Try again',
    home: 'Go home',
  },
);


export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const T = useText(TEXT);
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-8">
      <div className="w-full max-w-md rounded-xl bg-sub-alt/40 p-8 text-center">
        <h1 className="text-2xl font-semibold text-main">{T.title}</h1>
        <p className="mt-2 text-sub">{T.sub}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            {T.retry}
          </button>
          <Link href="/" className="btn-secondary">
            {T.home}
          </Link>
        </div>
      </div>
    </div>
  );
}
