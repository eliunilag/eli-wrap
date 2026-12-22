/**
 * The band, modelled from how each thing makes its sound: strings that ring,
 * a drum skin that bends, and a workshop of tools for percussion. No recordings,
 * so nothing to license. Every function returns one hit or note as raw samples.
 */
export const RATE = 32000;
export type Sound = Float32Array<ArrayBuffer>;

export const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

// Repeatable randomness, so the groove is human but the same for everyone.
let seed = 7;
export const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const noise = () => rand() * 2 - 1;

const make = (dur: number, f: (t: number, k: number) => number): Sound => {
  const out = new Float32Array(Math.floor(dur * RATE));
  const fade = Math.min(400, out.length); // never end on a click
  for (let k = 0; k < out.length; k++) out[k] = f(k / RATE, k) * Math.min(1, (out.length - k) / fade);
  return out;
};

/** Keep only the sound around one frequency. Higher `q` rings more. */
function band(sound: Sound, freq: number, q: number): Sound {
  const w = (2 * Math.PI * freq) / RATE;
  const alpha = Math.sin(w) / (2 * q);
  const a0 = 1 + alpha;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return sound.map((x) => {
    const y = (alpha * (x - x2) + 2 * Math.cos(w) * y1 - (1 - alpha) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  }) as Sound;
}

/**
 * A plucked string (Karplus-Strong): a burst of noise going round a delay line
 * the length of the string, losing brightness on each trip, as a real one does.
 */
function string(freq: number, dur: number, tone: number, ring: number): Sound {
  const out = new Float32Array(Math.floor(dur * RATE));
  const period = RATE / freq - 0.5;
  const n = Math.floor(period);
  const frac = period - n;
  const pick = Math.max(1, Math.round(n * 0.17)); // where along the string it is plucked
  const burst = new Float32Array(n);
  let soft = 0, mean = 0;
  for (let k = 0; k < n; k++) { soft += tone * (noise() - soft); burst[k] = soft; mean += soft / n; }
  for (let k = 0; k < out.length; k++) {
    let y = k < n ? burst[k] - mean : 0;
    if (k >= pick && k < n + pick) y -= 0.7 * (burst[k - pick] - mean);
    if (k > n + 2) {
      const a = 0.5 * (out[k - n] + out[k - n - 1]);
      const b = 0.5 * (out[k - n - 1] + out[k - n - 2]);
      y += ring * (a + frac * (b - a));
    }
    out[k] = y;
  }
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  return make(dur, (_, k) => out[k] / peak);
}

/** Clean highlife guitar. */
export const guitar = (midi: number, dur = 0.9) => string(hz(midi), dur, 0.75, 0.994);

/** Round bass, driven a little so phone speakers can still carry it. */
export const bass = (midi: number, dur: number) => {
  const s = string(hz(midi), dur, 0.25, 0.992);
  return make(dur, (t, k) => Math.tanh(1.8 * s[k] + 0.9 * Math.sin(2 * Math.PI * hz(midi) * t) * Math.exp(-3 * t)) * 0.8 * Math.min(1, t / 0.004));
};

/** Warm electric piano. */
export const keys = (midi: number, dur = 1.1) => {
  const w = 2 * Math.PI * hz(midi);
  return make(dur, (t) =>
    Math.sin(w * t + 1.1 * Math.exp(-5 * t) * Math.sin(w * t) + 0.25 * Math.exp(-28 * t) * Math.sin(w * 7 * t)) * Math.exp(-2.6 * t) * Math.min(1, t / 0.005));
};

export const kick = () => {
  let phase = 0;
  return make(0.3, (t) => {
    phase += (52 + 110 * Math.exp(-38 * t)) / RATE;
    return Math.tanh(1.7 * Math.sin(2 * Math.PI * phase) * Math.exp(-11 * t)) + 0.15 * noise() * Math.exp(-400 * t);
  });
};

/** Talking drum: the pitch slides while the skin rings, the way squeezing the cords does. */
export const talkingDrum = (from: number, to: number, dur = 0.42) => {
  let phase = 0;
  return make(dur, (t) => {
    phase += (from + (to - from) * (1 - Math.exp(-14 * t))) / RATE;
    const w = 2 * Math.PI * phase;
    return (Math.sin(w) * Math.exp(-7 * t) + 0.45 * Math.sin(1.59 * w) * Math.exp(-13 * t) + 0.25 * Math.sin(2.14 * w) * Math.exp(-20 * t)
      + 0.3 * noise() * Math.exp(-160 * t)) * Math.min(1, t / 0.002) * 0.8;
  });
};

/** A spanner struck and left to ring: the overtones of a free metal bar. */
export const spanner = (freq: number, dur = 0.55) =>
  make(dur, (t) => {
    const w = 2 * Math.PI * freq * t;
    return (Math.sin(w) * Math.exp(-7 * t) + 0.5 * Math.sin(2.756 * w) * Math.exp(-13 * t) + 0.22 * Math.sin(5.404 * w) * Math.exp(-26 * t)) * Math.min(1, t / 0.0008) * 0.6;
  });

/** A hammer tapping a workbench. */
export const hammer = () => {
  const thud = band(make(0.12, (t) => noise() * Math.exp(-60 * t)), 900, 2.5);
  return make(0.12, (t, k) => 2.4 * thud[k] + 0.4 * Math.sin(2 * Math.PI * 420 * t) * Math.exp(-55 * t));
};

/** A ratchet wrench: quick metal clicks. */
export const ratchet = (clicks = 6, gap = 0.035) => {
  const dur = clicks * gap + 0.05;
  const hits = make(dur, (t) => {
    const n = Math.min(clicks - 1, Math.floor(t / gap));
    return noise() * Math.exp(-420 * (t - n * gap)) * (0.55 + (0.45 * n) / clicks);
  });
  const metal = band(hits, 3100, 5);
  return make(dur, (_, k) => 2.6 * metal[k] + 0.25 * hits[k]);
};

/** Shekere: beads falling across a gourd. */
export const shekere = (accent: boolean) => {
  const dur = accent ? 0.13 : 0.07;
  const beads = band(make(dur, (t) => noise() * (Math.exp(-70 * t) * Math.min(1, t / 0.006) + (accent ? 0.6 * Math.exp(-45 * Math.abs(t - 0.045)) : 0))), 6200, 0.9);
  return make(dur, (_, k) => beads[k]);
};

/** Several people clapping, never quite together. */
export const clap = () => {
  const starts = [0, 0.009, 0.019, 0.027];
  const hands = make(0.24, (t) => noise() * starts.reduce((sum, s) => sum + (t >= s ? Math.exp(-(s === 0.027 ? 24 : 190) * (t - s)) * 0.6 : 0), 0));
  const room = band(hands, 1500, 1.1);
  return make(0.24, (_, k) => 1.2 * room[k]);
};
