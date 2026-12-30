'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-8">
      <div className="w-full max-w-md rounded-xl bg-sub-alt/40 p-8 text-center">
        <h1 className="text-2xl font-semibold text-main">ስህተት ተከስቷል</h1>
        <p className="mt-2 text-sub">Something went wrong. Please try again.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            እንደገና ሞክር
          </button>
          <Link href="/" className="btn-secondary">
            ወደ መነሻ
          </Link>
        </div>
      </div>
    </div>
  );
}
