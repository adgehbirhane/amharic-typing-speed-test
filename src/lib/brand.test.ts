import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

function pngSize(path: string): [number, number] {
  const b = readFileSync(join(root, path));
  expect(b.subarray(1, 4).toString()).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe('brand files', () => {
  it('uses the same logo for the favicon as the brand file', () => {
    const logo = readFileSync(join(root, 'public/brand/logo.svg'), 'utf8');
    expect(readFileSync(join(root, 'src/app/icon.svg'), 'utf8')).toBe(logo);
    // Transparent: no full-size background rectangle behind the key.
    expect(logo).not.toMatch(/<rect[^>]*width="64"[^>]*height="64"/);
  });

  it('has square PNG logos for sign-in screens and app icons at the right sizes', () => {
    expect(pngSize('public/brand/logo-120.png')).toEqual([120, 120]);
    expect(pngSize('public/brand/logo-512.png')).toEqual([512, 512]);
    expect(pngSize('public/icons/icon-192.png')).toEqual([192, 192]);
    expect(pngSize('public/icons/maskable-512.png')).toEqual([512, 512]);
    expect(pngSize('src/app/apple-icon.png')).toEqual([180, 180]);
    expect(pngSize('src/app/opengraph-image.png')).toEqual([1200, 630]);
  });
});
