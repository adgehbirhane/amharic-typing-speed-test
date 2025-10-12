'use client';

import React from 'react';

export function Footer() {
  return (
    <footer 
      className="border-t"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--card-bg)'
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div 
          className="text-center"
          style={{ color: 'var(--text-secondary)' }}
        >
          <p className="text-sm">
            አማርኛ የመተየብ ፍጥነት ፈተና - Amharic Typing Speed Test
          </p>
          <p 
            className="text-xs mt-2"
            style={{ color: 'var(--text-muted)' }}
          >
            Practice your Amharic typing skills and improve your speed and accuracy
          </p>
        </div>
      </div>
    </footer>
  );
}
