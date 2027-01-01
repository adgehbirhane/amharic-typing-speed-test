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
  bg: '#181c22',
  panel: '#222831',
  main: '#4fd1a1',
  text: '#ebe6dc',
  sub: '#a3a9b2',
};

function fontFamily(): string {
  if (typeof document === 'undefined') return 'sans-serif';
  const css = getComputedStyle(document.body).getPropertyValue('--font-ethiopic').trim();
  return css ? `${css}, sans-serif` : '"Noto Sans Ethiopic", sans-serif';
}

/** The outline of አ in the logo, on its 64-unit grid (the same as public/brand/logo.svg). */
const LOGO_GLYPH =
  'M26.58 46.26L22.54 46.26L30.06 27.98Q26.42 27.86 24.60 26.12Q22.78 24.38 22.78 20.78L22.78 20.78L22.78 17.74L26.42 17.74L26.42 20.46Q26.42 23.06 27.42 23.94Q28.42 24.82 30.50 24.82L30.50 24.82L35.18 24.82L26.58 46.26ZM41.46 46.26L37.82 46.26Q37.62 42.42 36.64 39.96Q35.66 37.50 34.20 36.04Q32.74 34.58 30.94 33.82L30.94 33.82L32.26 30.66Q34.66 31.42 36.60 33.18Q38.54 34.94 39.82 38.08Q41.10 41.22 41.46 46.26L41.46 46.26Z';

/** Draws the site's logo (a key with አ and a cursor) in a square of the given size. */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, font: string) {
  const k = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  roundRect(ctx, 5, 9, 54, 50, 13);
  ctx.fillStyle = '#0a5840';
  ctx.fill();
  const top = ctx.createLinearGradient(0, 5, 0, 51);
  top.addColorStop(0, '#2cc592');
  top.addColorStop(1, '#0f8a63');
  roundRect(ctx, 8, 5, 48, 46, 11);
  ctx.fillStyle = top;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  if (typeof Path2D === 'function') {
    ctx.save();
    ctx.translate(29, 28.5);
    ctx.scale(0.86, 0.86);
    ctx.translate(-32, -32);
    ctx.fill(new Path2D(LOGO_GLYPH));
    ctx.restore();
  } else {
    ctx.font = `700 30px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('አ', 29, 29);
  }
  roundRect(ctx, 41.5, 16, 3.2, 23, 1.6);
  ctx.fillStyle = '#c8f7e3';
  ctx.fill();
  ctx.restore();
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

  // Brand: the logo and the name.
  drawLogo(ctx, 64, 56, 72, font);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.main;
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
