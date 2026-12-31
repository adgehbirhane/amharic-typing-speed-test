import React from 'react';
import { act, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/components/ThemeProvider';
import { setOptions } from '@/lib/options';
import { SCENES, Scenery } from './Scenery';

async function show(theme: string, progress = 0.4) {
  window.localStorage.setItem('amharic-typing-theme', theme);
  const view = render(
    <ThemeProvider>
      <Scenery progress={progress} />
    </ThemeProvider>,
  );
  await act(async () => {});
  return view;
}

describe('heritage scenery', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.body.innerHTML = '';
  });

  it('shows the theme’s scene behind the page, hidden from screen readers and clicks', async () => {
    await show('lalibela');
    const scene = document.querySelector('[data-testid="scenery"]');
    expect(scene?.getAttribute('data-scene')).toBe('lalibela');
    expect(scene?.getAttribute('aria-hidden')).toBe('true');
    expect(scene?.parentElement).toBe(document.body);
  });

  it('shows nothing for a theme without a scene', async () => {
    await show('dark');
    expect(document.querySelector('[data-testid="scenery"]')).toBeNull();
  });

  it('can be turned off in settings', async () => {
    setOptions({ scenery: false });
    await show('tilet');
    expect(document.querySelector('[data-testid="scenery"]')).toBeNull();
  });

  it('draws every scene at the start, middle and end of a test', () => {
    for (const { scene: Scene } of Object.values(SCENES)) {
      for (const [p, done] of [[0, false], [0.5, false], [1, true]] as const) {
        const svg = renderToStaticMarkup(<svg>{<Scene p={p} done={done} />}</svg>);
        expect(svg).not.toContain('NaN');
        expect(svg.length).toBeGreaterThan(200);
      }
    }
  });
});
