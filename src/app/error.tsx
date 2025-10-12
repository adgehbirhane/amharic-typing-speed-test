'use client';

import { useEffect } from 'react';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-8"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <div className="max-w-md w-full mx-auto px-4">
        <Card>
          <div className="text-center space-y-6 p-8">
            {/* Error Icon */}
            <div className="flex justify-center">
              <div 
                className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{ 
                  backgroundColor: 'var(--error-bg)',
                  color: 'var(--error)'
                }}
              >
                <svg 
                  className="w-12 h-12" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M12 8v4m0 4h.01M6 12a6 6 0 1112 0 6 6 0 01-12 0z" 
                  />
                </svg>
              </div>
            </div>

            {/* Text Content */}
            <div className="space-y-3">
              <h1 
                className="text-2xl font-bold amharic-text"
                style={{ color: 'var(--text-primary)' }}
              >
                ስህተት ተከስቷል
              </h1>
              <p 
                className="text-lg opacity-70 mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Something went wrong!
              </p>
              <p 
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {error.message || 'An unexpected error occurred. Please try again.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button 
                onClick={reset}
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  border: 'none'
                }}
              >
                Try Again
              </Button>
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/'}
                style={{
                  borderColor: 'var(--primary)',
                  color: 'var(--primary)'
                }}
              >
                Go Home
              </Button>
            </div>

            {/* Technical Details */}
            <details 
              className="text-left cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <summary className="text-sm opacity-70 hover:opacity-100 transition-opacity">
                Technical Details
              </summary>
              <pre 
                className="mt-2 p-3 rounded text-xs overflow-auto max-h-32"
                style={{ 
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text-muted)'
                }}
              >
                {error.stack || error.message}
              </pre>
            </details>
          </div>
        </Card>
      </div>
    </div>
  );
}