"use client";

/**
 * The background groove: an original 8-bar loop, written here as notes and
 * rendered once in the visitor's browser (no audio file to download or license).
 * It is mixed up front rather than scheduled live, so the phone does no ongoing
 * work and taps can never make it stutter. In C, to match the effects in sound.ts.
 */
const BPM = 104;
const STEP = 60 / BPM / 4; // a sixteenth note
const BARS = 8;
const LOOP_SECONDS = BARS * 16 * STEP;
export const RATE = 24000;

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

// One chord a bar: bass note, then the voicing.
const CHORDS: [number, number[]][] = [
  [41, [57, 60, 64]], // Fmaj7
  [43, [59, 62, 67]], // G
  [40, [55, 59, 62]], // Em7
  [45, [57, 60, 67]], // Am7
  [41, [57, 60, 64]],
  [43, [59, 62, 67]],
  [36, [55, 60, 64]], // C
  [36, [55, 62, 64]], // Cadd9
];

// Melody per bar as [sixteenth, midi note]. Pentatonic, with room to breathe.
const MELODY: [number, number][][] = [
  [[0, 76], [3, 79], [6, 81], [10, 79]],
  [[0, 74], [3, 76], [6, 79]],
  [[0, 76], [3, 74], [6, 71], [10, 74]],
  [[0, 72], [6, 69]],
  [[0, 76], [3, 79], [6, 81], [10, 84]],
  [[0, 83], [3, 81], [6, 79], [12, 74]],
  [[0, 76], [3, 79], [6, 76], [10, 74]],
  [[0, 72]],
];

type Wave = "sine" | "triangle";

/**
 * Mix the loop into raw samples. Each distinct note is worked out once, then added
 * in wherever it is played. The work is done in slices of a few milliseconds so the
 * page never freezes while it happens, even on slow phones.
 * Notes that ring past the end wrap round to the start, so the loop has no seam.
 */
export async function renderLoop(rate = RATE): Promise<Float32Array<ArrayBuffer>> {
  let sliceStart = performance.now();
  const breathe = async () => {
    if (performance.now() - sliceStart < 6) return;
    await new Promise((r) => setTimeout(r));
    sliceStart = performance.now();
  };
  const length = Math.round(LOOP_SECONDS * rate);
  const out = new Float32Array(length);
  const cache = new Map<string, Float32Array>();

  const play = (key: string, at: number, make: () => Float32Array) => {
    let sound = cache.get(key);
    if (!sound) cache.set(key, (sound = make()));
    let i = Math.round(at * rate) % length;
    for (let k = 0; k < sound.length; k++) {
      out[i] += sound[k];
      if (++i === length) i = 0;
    }
  };

  /** Quick attack, then a fade to nothing. */
  const envelope = (t: number, dur: number) => Math.min(1, t / 0.006) * Math.pow(1 - t / dur, 2) * Math.exp((-3 * t) / dur);

  const note = (freq: number, at: number, dur: number, gain: number, wave: Wave, to = freq) =>
    play(`${freq}|${dur}|${gain}|${wave}`, at, () => {
      const sound = new Float32Array(Math.floor(dur * rate));
      let phase = 0;
      for (let k = 0; k < sound.length; k++) {
        const t = k / rate;
        phase += (to + (freq - to) * Math.exp((-12 * t) / dur)) / rate;
        const sine = Math.sin(2 * Math.PI * phase);
        sound[k] = (wave === "sine" ? sine : (2 / Math.PI) * Math.asin(sine)) * envelope(t, dur) * gain;
      }
      return sound;
    });

  /** A burst of noise; `bright` keeps only the top end (shaker), otherwise it is duller (rim). */
  const shake = (at: number, dur: number, gain: number, bright: boolean) =>
    play(`noise|${dur}|${gain}|${bright}`, at, () => {
      const sound = new Float32Array(Math.floor(dur * rate));
      let last = 0;
      for (let k = 0; k < sound.length; k++) {
        const n = Math.random() * 2 - 1;
        sound[k] = (bright ? (n - last) / 2 : (n + last) / 2) * envelope(k / rate, dur) * gain;
        last = n;
      }
      return sound;
    });

  for (let bar = 0; bar < BARS; bar++) {
    const at = (step: number) => (bar * 16 + step) * STEP;
    const [bass, chord] = CHORDS[bar];
    const parts: (() => void)[] = [
      ...[0, 4, 8, 12].map((s) => () => note(130, at(s), 0.26, 0.4, "sine", 46)), // kick
      ...[3, 6, 12].map((s) => () => shake(at(s), 0.1, 0.14, false)), // rim, 3-3-2 feel
      ...[0, 2, 4, 6, 8, 10, 12, 14].map((s) => () => shake(at(s), 0.06, s % 4 ? 0.09 : 0.05, true)), // shaker
      ...[[0, 2.6], [3, 2.6], [6, 4], [11, 3]].map(([s, d]) => () => note(hz(bass), at(s), d * STEP * 1.4, 0.34, "triangle")),
      ...[2, 7, 10].flatMap((s) => chord.map((n) => () => note(hz(n), at(s), 0.45, 0.08, "triangle"))),
      ...MELODY[bar].flatMap(([s, n]) => [
        () => note(hz(n), at(s), 0.8, 0.16, "sine"),
        () => note(hz(n) * 4, at(s), 0.1, 0.03, "sine"), // marimba-like knock
        () => note(hz(n), at(s + 3), 0.6, 0.045, "sine"), // soft echo
      ]),
    ];
    for (const part of parts) {
      part();
      await breathe();
    }
  }
  return out;
}
