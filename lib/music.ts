import { RATE, bass, clap, guitar, hammer, hz, kick, keys, rand, ratchet, shekere, spanner, talkingDrum, type Sound } from "./instruments";

/**
 * ELi's theme: a highlife groove in F whose percussion is an engineering workshop.
 * The tune opens on three rising notes, "E - L - i", and keeps coming back to them.
 *
 * It is written in layers that play in time with each other, so the story can bring
 * them in and out (SCENES, below) and the music grows with it. 16 bars, about 36 seconds.
 */
const BPM = 106;
const STEP = 60 / BPM / 4; // a sixteenth note
const SWING = 0.14; // how late the in-between notes sit; this is what makes it sway
const BARS = 16;

/** In the order they are made ready: the opening screen only needs the first two. */
export const LAYERS = ["guitar", "workshop", "drums", "bass", "tune", "keys"] as const;
export type Layer = (typeof LAYERS)[number];
type Mix = Record<Layer, number>;

/** How loud each layer is in each part of the story. */
export const SCENES: Record<string, Mix> = {
  // One guitar and the workshop: something is being built.
  intro: { workshop: 0.7, drums: 0, bass: 0, keys: 0, guitar: 1, tune: 0 },
  // The Chair walks in: drums and bass arrive with her.
  team: { workshop: 0.8, drums: 1, bass: 1, keys: 0, guitar: 0.9, tune: 0 },
  growth: { workshop: 1, drums: 1, bass: 1, keys: 0.8, guitar: 0.8, tune: 0.9 },
  october: { workshop: 0.7, drums: 0.8, bass: 1, keys: 0.6, guitar: 1, tune: 0.8 },
  november: { workshop: 0.9, drums: 1, bass: 1, keys: 1, guitar: 0.8, tune: 0.7 },
  december: { workshop: 1, drums: 1, bass: 1, keys: 0.8, guitar: 1, tune: 1 },
  // The Pad Bank: just warmth.
  gentle: { workshop: 0, drums: 0, bass: 0.7, keys: 1, guitar: 0.7, tune: 0 },
  end: { workshop: 1, drums: 1, bass: 1, keys: 1, guitar: 1, tune: 1 },
};

// One chord a bar: bass note, then four notes for the guitar and keys.
const F: Chord = [41, [65, 69, 72, 76]], Bb: Chord = [46, [65, 70, 74, 77]], Dm: Chord = [38, [65, 69, 72, 74]];
const C: Chord = [36, [64, 67, 70, 72]], Am: Chord = [45, [64, 67, 69, 72]], Gm: Chord = [43, [65, 67, 70, 74]];
type Chord = [number, number[]];
const CHORDS: Chord[] = [F, Bb, F, C, F, Bb, Dm, C, Bb, C, Am, Dm, Gm, C, F, F];

// The tune, per bar, as [sixteenth, note]. Bars 1, 3 and 5 open with E - L - i.
const TUNE: [number, number][][] = [
  [[0, 72], [3, 77], [6, 81], [10, 79], [12, 77]],
  [[0, 74], [3, 77], [6, 74]],
  [[0, 72], [3, 77], [6, 81], [10, 84]],
  [[0, 82], [3, 79], [6, 76]],
  [[0, 72], [3, 77], [6, 81], [10, 79], [12, 77]],
  [[0, 82], [3, 81], [6, 79], [8, 77]],
  [[2, 74], [4, 77], [6, 79], [8, 81]],
  [[0, 79], [6, 76]],
  [[0, 81], [3, 82], [6, 84]],
  [[0, 79], [3, 76], [6, 72]],
  [[0, 79], [3, 81], [6, 76]],
  [[0, 77], [3, 74]],
  [[0, 74], [2, 77], [4, 79], [6, 82]],
  [[0, 81], [3, 79], [6, 76], [10, 79]],
  [[0, 72], [3, 77], [6, 81]],
  [],
];
const SCALE = [0, 2, 4, 5, 7, 9, 10]; // F major, counted from C
/** The second guitar shadows the first a third below: the sound of highlife. */
const thirdBelow = (midi: number) => {
  const i = SCALE.indexOf(midi % 12);
  return midi - ((SCALE[i] - SCALE[(i + 5) % 7] + 12) % 12);
};

/**
 * Play every layer into its own loop, handing each over through `ready` as soon as it is
 * done. Work happens in slices of a few milliseconds so a phone never freezes, and notes
 * that ring past the end wrap to the start.
 */
export async function renderLayers(ready: (layer: Layer, sound: Sound) => void) {
  const length = Math.round(BARS * 16 * STEP * RATE);
  const cache = new Map<string, Sound>();
  const score = Object.fromEntries(LAYERS.map((l) => [l, []])) as unknown as Record<Layer, ((out: Sound) => void)[]>;

  /** Queue one hit. `loose` is how far off the grid a person might land, in seconds. */
  const play = (layer: Layer, bar: number, step: number, gain: number, key: string, sound: () => Sound, loose = 0.005) => {
    const at = (bar * 16 + step + (step % 2 === 1 ? SWING * 2 : 0)) * STEP + (rand() - 0.5) * 2 * loose;
    const level = gain * (0.88 + rand() * 0.24);
    score[layer].push((out) => {
      let s = cache.get(key);
      if (!s) cache.set(key, (s = sound()));
      let i = (Math.round(at * RATE) + length) % length;
      for (let k = 0; k < s.length; k++) {
        out[i] += s[k] * level;
        if (++i === length) i = 0;
      }
    });
  };

  for (let bar = 0; bar < BARS; bar++) {
    const [root, chord] = CHORDS[bar];
    const turn = bar % 4 === 3; // the end of each phrase gets a little fill

    // Workshop: spanners take the bell part, hammer the rim, ratchet winds up the fills.
    for (const s of [0, 3, 6, 10, 12]) play("workshop", bar, s, 0.13, `sp${s % 4 ? 1 : 0}`, () => spanner(s % 4 ? hz(89) : hz(84)));
    for (const s of [3, 6, 11]) play("workshop", bar, s, 0.2, "hammer", hammer);
    if (turn) play("workshop", bar, 12, 0.2, "ratchet", () => ratchet(8, STEP / 2), 0);
    for (let s = 0; s < 16; s++) if (s % 4 !== 1) play("workshop", bar, s, s % 4 === 2 ? 0.42 : 0.2, `sh${s % 4 === 2}`, () => shekere(s % 4 === 2), 0.007);

    // Drums: kick, claps, and a talking drum that answers the guitars.
    for (const s of [0, 7, 10]) play("drums", bar, s, s ? 0.3 : 0.42, "kick", kick, 0.002);
    for (const s of [4, 12]) play("drums", bar, s, 0.34, "clap", clap, 0.004);
    const talk: [number, number, number][] = turn
      ? [[8, 150, 235], [10, 235, 170], [11, 170, 250], [13, 250, 180], [14, 180, 140]]
      : bar % 2 ? [[10, 160, 230], [13, 230, 150]] : [[14, 150, 210]];
    for (const [s, a, b] of talk) play("drums", bar, s, 0.32, `td${a}-${b}`, () => talkingDrum(a, b));

    // Bass: leans into the next bar rather than sitting on every beat.
    for (const [s, up, d] of [[0, 0, 0.5], [3, 0, 0.3], [6, 7, 0.4], [10, 12, 0.3], [14, 7, 0.25]])
      play("bass", bar, s, s ? 0.2 : 0.27, `b${root + up}-${d}`, () => bass(root + up, d), 0.003);

    // Keys: soft chords off the beat.
    for (const s of [2, 9]) for (const n of chord) play("keys", bar, s, 0.07, `k${n}`, () => keys(n - 12 < 53 ? n : n - 12), 0.008);

    // Rhythm guitar: a rolling pattern across the chord.
    [0, 2, 1, 3, 2, 1, 2, 3, 1].forEach((c, i) => {
      const s = [0, 2, 3, 5, 6, 8, 10, 11, 14][i];
      play("guitar", bar, s, s % 4 ? 0.34 : 0.44, `g${chord[c]}`, () => guitar(chord[c]));
    });

    // The tune, on two guitars.
    for (const [s, n] of TUNE[bar]) {
      play("tune", bar, s, 0.68, `t${n}`, () => guitar(n, 1.2));
      play("tune", bar, s, 0.4, `t${thirdBelow(n)}`, () => guitar(thirdBelow(n), 1.2), 0.009);
    }
  }

  let slice = performance.now();
  for (const layer of LAYERS) {
    const out: Sound = new Float32Array(length);
    for (const hit of score[layer]) {
      hit(out);
      if (performance.now() - slice > 8) {
        await new Promise((r) => setTimeout(r));
        slice = performance.now();
      }
    }
    ready(layer, out);
  }
}

/** Each tap forward plays the next note of the ELi tune, so tapping through the story plays it. */
export const TAP_NOTES = TUNE.flat().map(([, n]) => n);
