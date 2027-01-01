import { describe, expect, it } from 'vitest';
import { CARD_HEIGHT, CARD_WIDTH, drawShareCard } from './shareCard';

function fakeContext() {
  const texts: string[] = [];
  const ctx = new Proxy(
    { texts },
    {
      get(target, prop) {
        if (prop === 'texts') return texts;
        if (prop === 'fillText') return (t: string) => texts.push(t);
        if (prop === 'measureText') return (t: string) => ({ width: t.length * 20 });
        if (prop === 'createRadialGradient' || prop === 'createLinearGradient') return () => ({ addColorStop() {} });
        return () => {};
      },
      set() {
        return true;
      },
    },
  );
  return ctx as unknown as CanvasRenderingContext2D & { texts: string[] };
}

describe('share card', () => {
  it('draws the numbers, labels, chips and address at social size', () => {
    const ctx = fakeContext();
    const canvas = { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement;
    drawShareCard(canvas, {
      headline: 'ዕለታዊ ፈተና #3',
      highlight: 'አዲስ የግል ክብረ ወሰን',
      main: { value: '42', label: 'ቃላት በደቂቃ' },
      second: { value: '97%', label: 'ትክክለኛነት' },
      chips: ['ደረጃ 4', '5 ቀን በተከታታይ'],
      url: 'typing.belay.et',
    });
    expect(canvas.width).toBe(CARD_WIDTH);
    expect(canvas.height).toBe(CARD_HEIGHT);
    for (const t of ['ዕለታዊ ፈተና #3', 'አዲስ የግል ክብረ ወሰን', '42', 'ቃላት በደቂቃ', '97%', 'ደረጃ 4', 'typing.belay.et', 'አማርኛን እንጻፍ']) {
      expect(ctx.texts).toContain(t);
    }
  });
});
