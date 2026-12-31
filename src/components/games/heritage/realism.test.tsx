import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { grainTexture, mat } from './kit';
import { startAmbience } from './ambience';
import { HeritageJourney } from './HeritageJourney';

describe('heritage realism', () => {
  it('makes a tileable surface grain with real variation, and gives materials smooth shading', () => {
    const texture = grainTexture();
    const data = texture.image.data as Uint8Array;
    expect(texture.image.width).toBe(128);
    let min = 255;
    let max = 0;
    for (let i = 0; i < data.length; i += 4) {
      min = Math.min(min, data[i]);
      max = Math.max(max, data[i]);
    }
    expect(max - min).toBeGreaterThan(60);
    const stone = mat('#a59d92');
    expect(stone.flatShading).toBe(false);
    expect(typeof stone.onBeforeCompile).toBe('function');
  });

  it('stays silent when the volume is off or the browser has no audio', () => {
    expect(startAmbience('aksum', 0)).toBeNull();
    expect(startAmbience('tana', 80)).toBeNull(); // jsdom has no Web Audio
  });

  describe('sound toggle', () => {
    beforeEach(() => window.localStorage.clear());

    it('turns the sounds of the place off and remembers it', async () => {
      render(<HeritageJourney />);
      await act(async () => {});
      const button = screen.getByTestId('heritage-sound');
      expect(button).toHaveAttribute('aria-pressed', 'true');
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'false');
      expect(window.localStorage.getItem('amharic-typing-heritage-sound')).toBe('off');
    });
  });
});
