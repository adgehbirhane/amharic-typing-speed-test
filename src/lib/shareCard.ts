import { getOptions } from '@/lib/options';
/**
 * Draws a result card (1200×630, the size social apps show best) for sharing on
 * Telegram, Facebook and the like. Drawn on a canvas in the browser: no server.
 */

export interface ShareCardData {
  /** Small line above the numbers, e.g. "ዕለታዊ ፈተና #12" or "ጊዜ · 30ሰ · አማርኛ". */
  headline: string;
  /** Optional highlight, e.g. "አዲስ የግል ክብረ ወሰን". */
  highlight?: string;
  main: { value: string; label: string };
  second: { value: string; label: string };
  /** Small facts along the bottom: level, streak, date. */
  chips: string[];
  url: string;
}

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

const COLORS = {
  bg: '#323437',
  panel: '#2c2e31',
  main: '#e2b714',
  text: '#d1d0c5',
  sub: '#8b8d90',
};

function fontFamily(): string {
  if (typeof document === 'undefined') return 'sans-serif';
  const css = getComputedStyle(document.body).getPropertyValue('--font-ethiopic').trim();
  return css ? `${css}, sans-serif` : '"Noto Sans Ethiopic", sans-serif';
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Waits until the Ethiopic font can be used on the canvas. */
export async function loadCardFont(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const family = fontFamily();
  await Promise.all([document.fonts.load(`700 64px ${family}`, 'አማርኛ'), document.fonts.load(`400 32px ${family}`, 'አማርኛ')]).catch(() => {});
}

export function drawShareCard(canvas: HTMLCanvasElement, data: ShareCardData): void {
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const font = fontFamily();

  // Background with a soft glow in the corner.
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  const glow = ctx.createRadialGradient(1100, 80, 20, 1100, 80, 520);
  glow.addColorStop(0, 'rgba(226, 183, 20, 0.18)');
  glow.addColorStop(1, 'rgba(226, 183, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Brand: letter mark and name.
  roundRect(ctx, 64, 56, 72, 72, 16);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.fillStyle = COLORS.main;
  ctx.font = `700 44px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('አ', 100, 94);
  ctx.textAlign = 'left';
  ctx.font = `700 36px ${font}`;
  ctx.fillText('አማርኛን እንጻፍ', 156, 84);
  ctx.fillStyle = COLORS.sub;
  ctx.font = `400 24px ${font}`;
  ctx.fillText(getOptions().locale === 'en' ? 'Amharic Typing Speed Test' : 'የአማርኛ መተየብ ፍጥነት ፈተና', 156, 118);

  // Headline and highlight.
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.sub;
  ctx.font = `400 30px ${font}`;
  ctx.fillText(data.headline, 64, 214);
  if (data.highlight) {
    ctx.font = `700 30px ${font}`;
    const w = ctx.measureText(data.highlight).width + 36;
    roundRect(ctx, CARD_WIDTH - 64 - w, 182, w, 46, 23);
    ctx.fillStyle = COLORS.main;
    ctx.fill();
    ctx.fillStyle = COLORS.bg;
    ctx.fillText(data.highlight, CARD_WIDTH - 64 - w + 18, 215);
  }

  // The two numbers.
  ctx.fillStyle = COLORS.main;
  ctx.font = `700 200px ${font}`;
  ctx.fillText(data.main.value, 56, 420);
  const mainWidth = ctx.measureText(data.main.value).width;
  ctx.fillStyle = COLORS.text;
  ctx.font = `400 34px ${font}`;
  ctx.fillText(data.main.label, 64, 470);

  const secondX = Math.max(560, 56 + mainWidth + 120);
  ctx.fillStyle = COLORS.main;
  ctx.font = `700 120px ${font}`;
  ctx.fillText(data.second.value, secondX, 420);
  ctx.fillStyle = COLORS.text;
  ctx.font = `400 34px ${font}`;
  ctx.fillText(data.second.label, secondX + 6, 470);

  // Chips and address along the bottom.
  ctx.font = `400 26px ${font}`;
  let x = 64;
  for (const chip of data.chips.filter(Boolean)) {
    const w = ctx.measureText(chip).width + 32;
    roundRect(ctx, x, 528, w, 46, 12);
    ctx.fillStyle = COLORS.panel;
    ctx.fill();
    ctx.fillStyle = COLORS.text;
    ctx.fillText(chip, x + 16, 560);
    x += w + 12;
  }
  ctx.fillStyle = COLORS.sub;
  ctx.textAlign = 'right';
  ctx.fillText(data.url, CARD_WIDTH - 64, 560);
  ctx.textAlign = 'left';
}

export function cardToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
