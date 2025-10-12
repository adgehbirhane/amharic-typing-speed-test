export default function Loading() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center py-8"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <div className="max-w-md w-full mx-auto px-4">
        <div 
          className="rounded-xl p-8 animate-pulse"
          style={{ 
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--card-border)'
          }}
        >
          <div className="text-center space-y-6">
            {/* Loading Spinner */}
            <div className="flex justify-center">
              <div 
                className="w-16 h-16 rounded-full border-4 animate-spin"
                style={{ 
                  borderColor: 'var(--border)',
                  borderTopColor: 'var(--primary)'
                }}
              ></div>
            </div>

            {/* Loading Text */}
            <div className="space-y-3">
              <div 
                className="h-6 rounded mx-auto w-48"
                style={{ backgroundColor: 'var(--border)' }}
              ></div>
              <div 
                className="h-4 rounded mx-auto w-32"
                style={{ backgroundColor: 'var(--border)' }}
              ></div>
              <div 
                className="h-3 rounded mx-auto w-24"
                style={{ backgroundColor: 'var(--border)' }}
              ></div>
            </div>

            {/* Progress Bar */}
            <div className="pt-4">
              <div 
                className="h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--border-light)' }}
              >
                <div 
                  className="h-full rounded-full animate-pulse"
                  style={{ 
                    backgroundColor: 'var(--primary)',
                    width: '60%',
                    animation: 'pulse 2s ease-in-out infinite'
                  }}
                ></div>
              </div>
            </div>

            {/* Loading Message */}
            <div>
              <p 
                className="text-sm opacity-70"
                style={{ color: 'var(--text-muted)' }}
              >
                እየጫነ ነው...
              </p>
              <p 
                className="text-xs opacity-50"
                style={{ color: 'var(--text-muted)' }}
              >
                Loading...
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}