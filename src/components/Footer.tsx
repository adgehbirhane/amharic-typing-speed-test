'use client';

import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="py-8 px-6 w-full mt-auto">
      <div className="max-w-8xl mx-auto">
        {/* Main footer content - matching header layout */}
        <div className="flex flex-col md:flex-row justify-around items-center gap-4">
          {/* Left side - Links */}
          <div className="flex items-center gap-6">
            <Link href="/contact" className="config-button text-sm">
              contact
            </Link>
            <Link href="/support" className="config-button text-sm">
              support
            </Link>
            <Link href="/github" className="config-button text-sm">
              github
            </Link>
          </div>

          {/* Center - Logo/Brand */}
          <div className="text-center">
            <p className="text-sub text-sm amharic-text">
              አማርኛን በፍጥነት እንጻፍ
            </p>
          </div>

          {/* Right side - Additional links */}
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="config-button text-sm">
              privacy
            </Link>
            <Link href="/terms" className="config-button text-sm">
              terms
            </Link>
          </div>
        </div>

        {/* Bottom text */}
        <div className="text-center mt-6 pt-6 border-t border-sub-alt">
          <p className="text-sub text-xs">
            inspired by Belay Birhanu • built for you to type amharic fast
          </p>
        </div>
      </div>
    </footer>
  );
}