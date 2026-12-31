import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEMES } from './themes';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync(join(__dirname, '../app/globals.css'), 'utf8');

describe('themes', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s is readable: text, labels, accent and buttons meet WCAG AA', (_id, t) => {
    const c = t.colors;
    expect(contrast(c.text, c.bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(c.sub, c.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.main, c.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.error, c.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.untyped, c.bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(c.bg, c.main)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(THEMES.map((t) => [t.id, t] as const))('%s has the same colours in the stylesheet', (id, t) => {
    const block = css.slice(css.indexOf(`[data-theme='${id}']`), css.indexOf('}', css.indexOf(`[data-theme='${id}']`)));
    expect(block).toContain(`--bg-color: ${t.colors.bg};`);
    expect(block).toContain(`--main-color: ${t.colors.main};`);
    expect(block).toContain(`--text-color: ${t.colors.text};`);
    expect(block).toContain(`--sub-color: ${t.colors.sub};`);
    expect(block).toContain(`color-scheme: ${t.scheme};`);
  });
});
