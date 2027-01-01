import React from 'react';

/**
 * Tests replace framer-motion with plain elements: animations depend on
 * real frame timing, which jsdom does not have, and they are not what the
 * tests check.
 */
const MOTION_PROPS = new Set([
  'initial',
  'animate',
  'exit',
  'transition',
  'variants',
  'whileHover',
  'whileTap',
  'whileFocus',
  'whileInView',
  'layout',
  'layoutId',
  'onAnimationComplete',
]);

function strip(props: Record<string, unknown>) {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) if (!MOTION_PROPS.has(key)) clean[key] = value;
  return clean;
}

const cache = new Map<string, React.ComponentType>();

export const motion = new Proxy(
  {},
  {
    get(_target, tag: string) {
      if (!cache.has(tag)) {
        const Component = React.forwardRef<HTMLElement, Record<string, unknown>>(function MotionStub(props, ref) {
          return React.createElement(tag, { ...strip(props), ref });
        });
        cache.set(tag, Component as unknown as React.ComponentType);
      }
      return cache.get(tag);
    },
  },
) as Record<string, React.ComponentType<Record<string, unknown>>>;

export function AnimatePresence({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export function MotionConfig({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
