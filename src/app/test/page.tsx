'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TypingTestPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the main page since that's where the typing test is now
    router.replace('/');
  }, [router]);

  return (
    <div className="min-h-screen py-8 px-6 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-main mx-auto mb-4"></div>
        <p className="text-sub">Redirecting to typing test...</p>
      </div>
    </div>
  );
}
