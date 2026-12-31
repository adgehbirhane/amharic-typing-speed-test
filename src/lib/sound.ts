import type { KeySound } from '@/lib/options';

/**
 * Key sounds made in the browser with the Web Audio API: no sound files to download.
 * The audio context starts on the first key press, as browsers require.
 */
let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!context) context = new Ctor();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  const length = Math.floor(ctx.sampleRate * 0.05);
  noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  return noise;
}

function burst(ctx: AudioContext, gain: number, filterHz: number, q: number, duration: number) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterHz * (0.94 + Math.random() * 0.12);
  filter.Q.value = q;
  const amp = ctx.createGain();
  const t = ctx.currentTime;
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(t);
  source.stop(t + duration + 0.01);
}

function tone(ctx: AudioContext, gain: number, from: number, to: number, duration: number, type: OscillatorType) {
  const osc = ctx.createOscillator();
  osc.type = type;
  const amp = ctx.createGain();
  const t = ctx.currentTime;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + duration);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.01);
}

/** One key press. `volume` is 0 to 100. */
export function playKey(sound: KeySound, volume: number) {
  if (sound === 'off' || volume <= 0) return;
  const ctx = audio();
  if (!ctx) return;
  const v = (volume / 100) ** 1.5;
  if (sound === 'click') {
    burst(ctx, 0.9 * v, 3200, 1.2, 0.035);
  } else if (sound === 'typewriter') {
    burst(ctx, 1.1 * v, 1800, 0.8, 0.06);
    tone(ctx, 0.25 * v, 220, 90, 0.05, 'square');
  } else {
    tone(ctx, 0.35 * v, 660, 520, 0.06, 'sine');
  }
}

/** A wrong letter. */
export function playError(volume: number) {
  if (volume <= 0) return;
  const ctx = audio();
  if (!ctx) return;
  tone(ctx, 0.3 * (volume / 100) ** 1.5, 180, 120, 0.12, 'triangle');
}

/** A short rising chime for a finished goal, such as a stamp in the heritage journey. */
export function playChime(volume: number) {
  if (volume <= 0) return;
  const ctx = audio();
  if (!ctx) return;
  const v = 0.22 * (volume / 100) ** 1.5;
  [523.25, 659.25, 783.99].forEach((hz, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const amp = ctx.createGain();
    const t = ctx.currentTime + i * 0.11;
    osc.frequency.setValueAtTime(hz, t);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(v, t + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.52);
  });
}
