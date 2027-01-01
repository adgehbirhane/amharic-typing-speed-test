import React from 'react';
import type { GameId } from '@/lib/games/registry';

/**
 * A small drawn scene for each game, in the theme's own colours, so every card has a picture
 * that changes with the theme. Shapes only move on hover, and not at all with reduced motion.
 */
export function GameCover({ id, className = '' }: { id: GameId | 'live-race'; className?: string }) {
  return (
    <svg
      viewBox="0 0 320 120"
      preserveAspectRatio="xMidYMid slice"
      className={`game-cover text-main ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`cover-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect width="320" height="120" fill={`url(#cover-sky-${id})`} />
      {SCENES[id]}
    </svg>
  );
}

const SCENES: Record<GameId | 'live-race', React.ReactNode> = {
  // A stela against the sun, with the highland ridges behind it.
  'heritage-journey': (
    <g>
      <circle cx="232" cy="52" r="26" fill="currentColor" opacity="0.22" className="cover-float" />
      <path d="M0 96 C50 70 90 78 130 88 S220 64 320 84 V120 H0Z" fill="currentColor" opacity="0.14" />
      <path d="M0 106 C70 92 120 100 170 104 S260 90 320 98 V120 H0Z" fill="currentColor" opacity="0.22" />
      <g className="cover-rise" fill="currentColor">
        <path d="M150 104 V34 Q150 22 160 18 Q170 22 170 34 V104Z" opacity="0.55" />
        {[40, 54, 68, 82].map((y) => (
          <rect key={y} x="155" y={y} width="10" height="6" rx="1" fill="var(--bg-color)" opacity="0.55" />
        ))}
        <path d="M124 104 V58 Q124 50 130 47 Q136 50 136 58 V104Z" opacity="0.35" />
        <path d="M186 104 V66 Q186 60 191 57 Q196 60 196 66 V104Z" opacity="0.3" />
      </g>
    </g>
  ),
  // Three lanes with the cars spread out along them.
  'car-race': (
    <g>
      {[36, 64, 92].map((y) => (
        <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="10 10" />
      ))}
      <line x1="262" x2="262" y1="22" y2="106" stroke="currentColor" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="4 4" />
      {[
        [170, 50, 0.35],
        [214, 78, 0.9],
        [120, 22, 0.25],
      ].map(([x, y, o], i) => (
        <g key={i} className="cover-drive" style={{ animationDelay: `${i * 120}ms` }} opacity={o}>
          <rect x={x} y={y} width="38" height="14" rx="5" fill="currentColor" />
          <rect x={x + 22} y={y + 3} width="9" height="8" rx="2" fill="var(--bg-color)" opacity="0.6" />
        </g>
      ))}
    </g>
  ),
  // A fort on the right with words coming at it.
  'typing-defense': (
    <g>
      <path d="M244 110 V52 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 V110Z" fill="currentColor" opacity="0.45" />
      <rect x="276" y="80" width="16" height="30" rx="8" fill="var(--bg-color)" opacity="0.5" />
      <line x1="0" x2="320" y1="110" y2="110" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      {[
        [30, 44, 46],
        [92, 72, 38],
        [150, 30, 52],
        [176, 88, 34],
      ].map(([x, y, w], i) => (
        <g key={i} className="cover-drive" style={{ animationDelay: `${i * 90}ms` }}>
          <rect x={x} y={y} width={w} height="12" rx="6" fill="currentColor" opacity={0.2 + i * 0.12} />
        </g>
      ))}
    </g>
  ),
  // Fidel falling in columns toward the ground.
  'word-rain': (
    <g fill="currentColor" fontFamily="var(--font-amharic), serif" fontSize="18" textAnchor="middle">
      {[
        [40, 30, 'ሰ', 0.5],
        [82, 62, 'ላ', 0.3],
        [128, 24, 'ም', 0.65],
        [170, 74, 'ቤ', 0.35],
        [212, 40, 'ት', 0.55],
        [256, 66, 'ሀ', 0.3],
        [292, 28, 'ገ', 0.45],
      ].map(([x, y, ch, o], i) => (
        <text key={i} x={x} y={y} opacity={o as number} className="cover-fall" style={{ animationDelay: `${i * 70}ms` }}>
          {ch}
        </text>
      ))}
      <rect x="0" y="104" width="320" height="16" fill="currentColor" opacity="0.18" />
    </g>
  ),
  // Balloons rising, one of them golden.
  'balloon-pop': (
    <g>
      {[
        [60, 64, 16, 0.3],
        [118, 40, 20, 0.55],
        [182, 70, 15, 0.35],
        [236, 34, 18, 0.45],
        [284, 62, 14, 0.25],
      ].map(([x, y, r, o], i) => (
        <g key={i} className="cover-rise" style={{ animationDelay: `${i * 80}ms` }}>
          <line x1={x} x2={x + 3} y1={y + r} y2={y + r + 26} stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          <ellipse cx={x} cy={y} rx={r * 0.86} ry={r} fill={i === 1 ? 'var(--caret-color, currentColor)' : 'currentColor'} opacity={o} />
        </g>
      ))}
    </g>
  ),
  // Two cursors side by side, racing.
  'live-race': (
    <g>
      {[44, 76].map((y, i) => (
        <g key={y}>
          <rect x="24" y={y} width="272" height="10" rx="5" fill="currentColor" opacity="0.12" />
          <rect x="24" y={y} width={i ? 150 : 196} height="10" rx="5" fill="currentColor" opacity={i ? 0.3 : 0.55} className="cover-grow" />
        </g>
      ))}
    </g>
  ),
};
