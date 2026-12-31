import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider, themeInitScript, useTheme } from './ThemeProvider';

function Probe() {
  const { themeId, theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      {themeId}:{theme}
    </button>
  );
}

describe('theme choice', () => {
  it('applies a saved theme before the page paints, and ignores unknown ones', () => {
    window.localStorage.setItem('amharic-typing-theme', 'ocean');
    new Function(themeInitScript)();
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean');
    window.localStorage.setItem('amharic-typing-theme', 'neon');
    new Function(themeInitScript)();
    expect(['dark', 'light']).toContain(document.documentElement.getAttribute('data-theme'));
  });

  it('switches a dark theme to light from the header button', async () => {
    window.localStorage.setItem('amharic-typing-theme', 'forest');
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    await act(async () => {});
    expect(screen.getByRole('button').textContent).toBe('forest:dark');
    act(() => screen.getByRole('button').click());
    expect(screen.getByRole('button').textContent).toBe('light:light');
  });
});
