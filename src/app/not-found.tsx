import Link from 'next/link';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';

export default function NotFound() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center py-8"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <div className="max-w-md w-full mx-auto px-4">
        <Card>
          <div className="text-center space-y-6 p-8">
            {/* 404 Icon */}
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
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" 
                  />
                </svg>
              </div>
            </div>

            {/* Text Content */}
            <div className="space-y-3">
              <h1 
                className="text-4xl font-bold amharic-text"
                style={{ color: 'var(--text-primary)' }}
              >
                ፬፻፬ - ገጹ አልተገኘም
              </h1>
              <p 
                className="text-lg opacity-70 mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                404 - Page Not Found
              </p>
              <p 
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                The page you are looking for doesn&apos;t exist or has been moved.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Link href="/" className="flex-1">
                <Button 
                  className="w-full"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    border: 'none'
                  }}
                >
                  Go Home
                </Button>
              </Link>
              <Link href="/test" className="flex-1">
                <Button 
                  variant="outline"
                  className="w-full"
                  style={{
                    borderColor: 'var(--primary)',
                    color: 'var(--primary)'
                  }}
                >
                  Start Typing Test
                </Button>
              </Link>
            </div>

            {/* Additional Help */}
            <div 
              className="pt-4 border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <p 
                className="text-xs opacity-70"
                style={{ color: 'var(--text-muted)' }}
              >
                If you believe this is an error, please check the URL or navigate back to the homepage.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}