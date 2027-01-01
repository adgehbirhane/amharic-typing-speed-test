import React from 'react';

/** The letter አ as drawn in the logo (the same outline as public/brand/logo.svg). */
const GLYPH =
  'M26.58 46.26L22.54 46.26L30.06 27.98Q26.42 27.86 24.60 26.12Q22.78 24.38 22.78 20.78L22.78 20.78L22.78 17.74L26.42 17.74L26.42 20.46Q26.42 23.06 27.42 23.94Q28.42 24.82 30.50 24.82L30.50 24.82L35.18 24.82L26.58 46.26ZM41.46 46.26L37.82 46.26Q37.62 42.42 36.64 39.96Q35.66 37.50 34.20 36.04Q32.74 34.58 30.94 33.82L30.94 33.82L32.26 30.66Q34.66 31.42 36.60 33.18Q38.54 34.94 39.82 38.08Q41.10 41.22 41.46 46.26L41.46 46.26Z';

/**
 * The site's logo: a keyboard key with the letter አ and a typing cursor. In the page it takes
 * the current theme's colours, so it matches every theme; the files in public/brand keep the
 * brand green for app icons, search results and sign-in screens.
 */
export function BrandMark({ size = 36, className = '', title }: { size?: number; className?: string; title?: string }) {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={`brand-shine-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="5" y="9" width="54" height="50" rx="13" style={{ fill: 'color-mix(in srgb, var(--main-color) 55%, #000)' }} />
      <rect x="8" y="5" width="48" height="46" rx="11" style={{ fill: 'var(--main-color)' }} />
      <rect x="8" y="5" width="48" height="46" rx="11" fill={`url(#brand-shine-${id})`} />
      <g transform="translate(29 28.5) scale(.86) translate(-32 -32)">
        <path d={GLYPH} strokeWidth="1.2" strokeLinejoin="round" style={{ fill: 'var(--bg-color)', stroke: 'var(--bg-color)' }} />
      </g>
      <rect x="41.5" y="16" width="3.2" height="23" rx="1.6" style={{ fill: 'var(--bg-color)', opacity: 0.75 }} />
    </svg>
  );
}
