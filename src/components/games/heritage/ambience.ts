import type { HeritageSiteId } from '@/lib/games/heritage';

/**
 * Quiet sounds of each place, made in the browser with the Web Audio API (no files to
 * download, so they work offline): wind over the land, water at Lake Tana, birds in
 * the countryside, and a footstep or paddle stroke for every word typed.
 */
export interface Ambience {
  /** One footstep, or a paddle stroke on the lake. */
  step: () => void;
  stop: () => void;
}

const BIRDS: HeritageSiteId[] = ['aksum', 'gondar', 'lalibela', 'tiya', 'konso', 'tana'];

function noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Brown-ish noise: softer and more natural than white noise.
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function loop(ctx: AudioContext, buffer: AudioBuffer, out: AudioNode, filter: BiquadFilterType, hz: number, gain: number, swellHz: number) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = hz;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  // A slow swell, like gusts of wind or waves.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = swellHz;
  const depth = ctx.createGain();
  depth.gain.value = gain * 0.6;
  lfo.connect(depth).connect(amp.gain);
  source.connect(f).connect(amp).connect(out);
  source.start();
  lfo.start();
  return () => {
    source.stop();
    lfo.stop();
  };
}

export function startAmbience(siteId: HeritageSiteId, volume: number): Ambience | null {
  if (typeof window === 'undefined' || volume <= 0) return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const ctx = new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.55 * (volume / 100) ** 1.5, ctx.currentTime + 1.5);
  master.connect(ctx.destination);

  const noise = noiseBuffer(ctx, 3);
  const stops: (() => void)[] = [];
  stops.push(loop(ctx, noise, master, 'bandpass', siteId === 'simien' ? 520 : 380, siteId === 'simien' ? 0.16 : 0.08, 0.07));
  if (siteId === 'tana') stops.push(loop(ctx, noise, master, 'lowpass', 600, 0.22, 0.22));

  let birdTimer: number | undefined;
  if (BIRDS.includes(siteId)) {
    const chirp = () => {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.random() * 1.6 - 0.8;
      pan.connect(master);
      const base = 2200 + Math.random() * 1600;
      const notes = 2 + Math.floor(Math.random() * 3);
      for (let n = 0; n < notes; n++) {
        const t = ctx.currentTime + n * 0.13;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.4, t + 0.07);
        const amp = ctx.createGain();
        amp.gain.setValueAtTime(0.0001, t);
        amp.gain.exponentialRampToValueAtTime(0.05, t + 0.015);
        amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        osc.connect(amp).connect(pan);
        osc.start(t);
        osc.stop(t + 0.1);
      }
      birdTimer = window.setTimeout(chirp, 2500 + Math.random() * 5000);
    };
    birdTimer = window.setTimeout(chirp, 1500);
  }

  const boat = siteId === 'tana';
  return {
    step() {
      const t = ctx.currentTime;
      const source = ctx.createBufferSource();
      source.buffer = noise;
      const f = ctx.createBiquadFilter();
      f.type = boat ? 'bandpass' : 'lowpass';
      f.frequency.value = boat ? 900 : 260 + Math.random() * 80;
      const amp = ctx.createGain();
      const length = boat ? 0.4 : 0.09;
      amp.gain.setValueAtTime(boat ? 0.35 : 0.55, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
      source.connect(f).connect(amp).connect(master);
      source.start(t, Math.random() * 2, length + 0.02);
    },
    stop() {
      window.clearTimeout(birdTimer);
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + 0.6);
      window.setTimeout(() => {
        stops.forEach((s) => s());
        void ctx.close();
      }, 700);
    },
  };
}
