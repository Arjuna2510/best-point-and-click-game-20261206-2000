// Synthesised sound for Gull Rock: no audio files, every sound is built
// from WebAudio oscillators and filtered noise, so the game loads nothing.

let ctx = null;
let muted = false;
let waveGain = null;

// Lazily created on the first user gesture, so browsers allow it.
export function ensureAudio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // A low, slow wash for the sea, kept quiet under everything else.
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.96 + white * 0.04;
      data[i] = last * 2.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    waveGain = ctx.createGain();
    waveGain.gain.value = muted ? 0 : 0.05;
    src.connect(filter).connect(waveGain).connect(ctx.destination);
    src.start();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = !!value;
  if (waveGain && ctx) waveGain.gain.value = muted ? 0 : 0.05;
  return muted;
}

// One short tone: frequency, seconds, shape, and loudness.
function tone(freq, dur, type, vol, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A burst of filtered noise, for creaks, wind and the flint strike.
function noiseBurst(dur, freq, vol, when = 0, sweepTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  filter.Q.value = 1.2;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

// The named sounds the game plays.
export const sfx = {
  click() {
    ensureAudio();
    tone(660, 0.07, 'triangle', 0.12);
  },
  pickup() {
    ensureAudio();
    tone(523, 0.12, 'sine', 0.16);
    tone(784, 0.18, 'sine', 0.14, 0.09);
  },
  doorCreak() {
    ensureAudio();
    noiseBurst(0.7, 300, 0.22, 0, 90);
    tone(110, 0.5, 'sawtooth', 0.05, 0.05);
  },
  unlock() {
    ensureAudio();
    tone(392, 0.08, 'square', 0.08);
    tone(587, 0.12, 'square', 0.08, 0.1);
  },
  pour() {
    ensureAudio();
    noiseBurst(0.9, 900, 0.1, 0, 300);
  },
  flint() {
    ensureAudio();
    noiseBurst(0.12, 3200, 0.25);
    noiseBurst(0.12, 2600, 0.2, 0.14);
  },
  lampHum() {
    ensureAudio();
    tone(196, 1.4, 'sine', 0.06);
    tone(294, 1.4, 'sine', 0.04, 0.1);
  },
  gull() {
    ensureAudio();
    tone(1180, 0.16, 'sine', 0.12);
    tone(980, 0.2, 'sine', 0.1, 0.16);
    tone(1120, 0.14, 'sine', 0.08, 0.36);
  },
  bell() {
    ensureAudio();
    tone(880, 0.5, 'sine', 0.14);
    tone(1318, 0.6, 'sine', 0.1, 0.05);
  },
  win() {
    ensureAudio();
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, i * 0.14));
  },
};
