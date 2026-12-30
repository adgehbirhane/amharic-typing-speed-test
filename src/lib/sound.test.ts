import { afterEach, describe, expect, it, vi } from 'vitest';

function node() {
  const n = {
    connect: vi.fn(() => n),
    start: vi.fn(),
    stop: vi.fn(),
    frequency: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    Q: { value: 0 },
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    type: '',
    buffer: null as unknown,
  };
  return n;
}

class FakeAudioContext {
  static made = 0;
  state = 'running';
  sampleRate = 8000;
  currentTime = 0;
  destination = {};
  constructor() {
    FakeAudioContext.made++;
  }
  createBuffer = (_c: number, length: number) => ({ sampleRate: 8000, getChannelData: () => new Float32Array(length) });
  createBufferSource = vi.fn(node);
  createBiquadFilter = vi.fn(node);
  createGain = vi.fn(node);
  createOscillator = vi.fn(node);
  resume = vi.fn();
}

describe('key sounds', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('does nothing when the browser has no audio', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const { playKey, playError } = await import('./sound');
    expect(() => {
      playKey('click', 50);
      playError(50);
    }).not.toThrow();
  });

  it('makes each sound from one shared audio context, and stays quiet when off', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const { playKey, playError } = await import('./sound');
    playKey('off', 50);
    playKey('click', 0);
    expect(FakeAudioContext.made).toBe(0);
    playKey('click', 50);
    playKey('typewriter', 50);
    playKey('soft', 50);
    playError(50);
    expect(FakeAudioContext.made).toBe(1);
  });
});
