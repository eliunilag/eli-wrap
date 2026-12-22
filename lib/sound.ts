"use client";

import { RATE, renderLoop } from "./music";

/**
 * Background music (lib/music.ts) plus tiny sound effects, synthesised with the Web Audio API (no audio files, so
 * nothing to license or download). Browsers only allow sound after the visitor
 * taps, so the first tap ("Tap to start") unlocks it. Muting is remembered.
 */
const KEY = "eli-wrapped-muted";
let ctx: AudioContext | null = null;
let muted = false;
const listeners = new Set<(m: boolean) => void>();

if (typeof window !== "undefined") {
  try { muted = localStorage.getItem(KEY) === "1"; } catch {}
}

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem(KEY, m ? "1" : "0"); } catch {}
  syncMusic();
  listeners.forEach((l) => l(m));
}
export function onMutedChange(l: (m: boolean) => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** Call from a tap/click handler: creates or resumes the audio engine. */
export function unlockSound() {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx ??= new AC();
  if (ctx.state !== "running") void ctx.resume();
  syncMusic();
}

/* ---------- Background music ---------- */

/** Sits under the effects, so taps still read clearly. */
const MUSIC_LEVEL = 0.5;
let musicGain: GainNode | null = null;

/** Start the loop the first time it is wanted; after that, just fade it in or out. */
function syncMusic() {
  if (!ctx) return;
  if (musicGain) {
    musicGain.gain.setTargetAtTime(muted ? 0 : MUSIC_LEVEL, ctx.currentTime, muted ? 0.05 : 0.4);
    return;
  }
  if (muted) return;
  const audio = ctx;
  const gain = (musicGain = audio.createGain());
  gain.gain.value = 0;
  gain.connect(audio.destination);
  void prepareMusic().then((samples) => {
    const buffer = audio.createBuffer(1, samples.length, RATE);
    buffer.copyToChannel(samples, 0);
    const src = audio.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(gain);
    src.start();
    syncMusic();
  });
}

let loop: ReturnType<typeof renderLoop> | null = null;
/** Get the music ready ahead of the first tap. Safe to call more than once. */
export const prepareMusic = () => (loop ??= renderLoop());

// Go quiet when the visitor switches app or locks their phone, and pick up where it left off.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void ctx?.suspend();
    else void ctx?.resume();
  });
}

function tone(freq: number, at: number, dur: number, opts: { type?: OscillatorType; gain?: number; to?: number } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.12, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(at: number, dur: number, gain = 0.06, from = 800, to = 4000) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  /** Next screen: a soft, bright tick. */
  next: () => tone(660, 0, 0.09, { type: "triangle", gain: 0.08, to: 880 }),
  /** Previous screen: the same tick, falling. */
  back: () => tone(660, 0, 0.09, { type: "triangle", gain: 0.07, to: 440 }),
  /** A new month: whoosh plus a little rising chord. */
  month: () => {
    noise(0, 0.35, 0.05, 400, 3000);
    [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.12 + i * 0.07, 0.35, { gain: 0.08 }));
  },
  /** A number landing. */
  stat: () => {
    tone(300, 0, 0.5, { type: "sine", gain: 0.05, to: 900 });
    tone(1046.5, 0.5, 0.4, { gain: 0.09 });
  },
  /** Something opened or tapped. */
  pop: () => tone(420, 0, 0.12, { type: "sine", gain: 0.12, to: 140 }),
  /** Celebration: a sparkly arpeggio. */
  win: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.08, 0.3, { type: "triangle", gain: 0.08 })),
};
export type SoundName = keyof typeof sfx;
