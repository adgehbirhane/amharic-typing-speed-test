import React from 'react';
import { LUCIDE_SHAPES, type IconShape } from './shapes';

/** Shapes drawn for this project (same 24×24 grid and 2px stroke as the Lucide shapes). */
const CUSTOM_SHAPES = {
  balloon: [
    ['path', { d: 'M12 2.5a6 6 0 0 0-6 6.2c0 3.7 2.9 6.5 6 7.3 3.1-.8 6-3.6 6-7.3a6 6 0 0 0-6-6.2z' }],
    ['path', { d: 'm10.8 16 1.2 1.6 1.2-1.6' }],
    ['path', { d: 'M12 17.6c-1.4 1.3 1.2 2.4-.2 4' }],
    ['path', { d: 'M9.2 6.6a3.4 3.4 0 0 1 2-1.6' }],
  ],
  stela: [
    ['path', { d: 'M9.5 20V6.5a2.5 2.5 0 0 1 5 0V20' }],
    ['path', { d: 'M5 20.5h14' }],
    ['path', { d: 'M7.5 20.5V19h9v1.5' }],
    ['path', { d: 'M11 9h2' }],
    ['path', { d: 'M11 12.5h2' }],
    ['path', { d: 'M11 16h2' }],
  ],
  burst: [
    ['path', { d: 'M12 2.5v4' }],
    ['path', { d: 'm18.7 5.3-2.8 2.8' }],
    ['path', { d: 'M21.5 12h-4' }],
    ['path', { d: 'm18.7 18.7-2.8-2.8' }],
    ['path', { d: 'M12 21.5v-4' }],
    ['path', { d: 'm5.3 18.7 2.8-2.8' }],
    ['path', { d: 'M2.5 12h4' }],
    ['path', { d: 'm5.3 5.3 2.8 2.8' }],
    ['circle', { cx: 12, cy: 12, r: 1.6 }],
  ],
} satisfies Record<string, IconShape[]>;

const SHAPES: Record<string, IconShape[]> = { ...LUCIDE_SHAPES, ...CUSTOM_SHAPES };

export type IconName = keyof typeof LUCIDE_SHAPES | keyof typeof CUSTOM_SHAPES;

/**
 * Parts of an icon that move on their own (the rest of the icon moves as a whole).
 * Keyed by icon, then by shape index.
 */
const PARTS: Partial<Record<IconName, Record<number, string>>> = {
  target: { 0: 'ring', 1: 'ring', 2: 'ring' },
  party: { 1: 'spark', 2: 'spark', 3: 'spark', 4: 'spark', 5: 'spark', 6: 'spark', 7: 'spark', 8: 'spark' },
  car: { 1: 'wheel', 3: 'wheel' },
  rain: { 1: 'drop', 2: 'drop', 3: 'drop' },
  balloon: { 2: 'string' },
  burst: { 0: 'ray', 1: 'ray', 2: 'ray', 3: 'ray', 4: 'ray', 5: 'ray', 6: 'ray', 7: 'ray' },
};

/**
 * How the icon moves. Combine with spaces, e.g. "enter loop".
 * - enter: the lines draw themselves in once, when the icon appears
 * - loop: the icon's own gentle animation keeps playing (a flickering flame, falling rain…)
 * - hover: the icon's animation plays while the pointer is over it or over a parent with the "icon-trigger" class
 * Nothing moves for people who ask their system to reduce motion.
 */
export type IconMotion = 'none' | 'enter' | 'loop' | 'hover' | 'enter loop' | 'enter hover';

interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'name' | 'ref'> {
  name: IconName;
  size?: number | string;
  motion?: IconMotion;
  /** Accessible name. Without it the icon is hidden from screen readers (decorative). */
  title?: string;
  strokeWidth?: number;
}

/** A transparent, theme-aware (currentColor) line icon with optional motion. */
export function Icon({ name, size = 20, motion = 'enter', title, strokeWidth = 2, className, ...rest }: IconProps) {
  const parts = PARTS[name] ?? {};
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={['ai', `ai-${name}`, className].filter(Boolean).join(' ')}
      data-motion={motion}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      {title && <title>{title}</title>}
      {SHAPES[name].map(([tag, attrs], i) =>
        React.createElement(tag, {
          key: i,
          ...attrs,
          pathLength: 1,
          className: parts[i] ? `ai-s ai-${parts[i]}` : 'ai-s',
          style: { '--i': i } as React.CSSProperties,
        }),
      )}
    </svg>
  );
}
