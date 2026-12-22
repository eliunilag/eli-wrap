"use client";

import type { Track } from "@/content/schema";
import { RATE, guitar, hammer, ratchet, spanner, talkingDrum, type Sound } from "./instruments";
import { SCENES, TAP_NOTES, renderLayers, type Layer } from "./music";

/**
 * Plays ELi's theme (lib/music.ts) and the tap sounds, all from the same band
 * (lib/instruments.ts), so effects sound like part of the music. No audio files.
 * Browsers only allow sound after a tap, so the first tap unlocks it. Muting is remembered.
 */
const KEY = "eli-wrapped-muted";
const MUSIC_LEVEL = 0.8;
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
  startMusic();
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, m ? 0.03 : 0.2);
  listeners.forEach((l) => l(m));
}
export function onMutedChange(l: (m: boolean) => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/* ---------- The desk: everything goes through one limiter and one small room ---------- */

let master: GainNode | null = null;
let room: ConvolverNode | null = null;

/** Call from a tap/click handler: creates or resumes the audio engine. */
export function unlockSound() {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.ratio.value = 8;
    limiter.connect(ctx.destination);
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(limiter);
    // A short, wide echo, so the band sounds like it is in a room with you.
    const echo = ctx.createBuffer(2, ctx.sampleRate * 0.9, ctx.sampleRate);
    for (const side of [0, 1]) {
      const d = echo.getChannelData(side);
      let soft = 0;
      for (let k = 0; k < d.length; k++) {
        soft += 0.35 * (Math.random() * 2 - 1 - soft);
        d[k] = soft * Math.pow(1 - k / d.length, 3);
      }
    }
    room = ctx.createConvolver();
    room.buffer = echo;
    room.connect(master);
  }
  if (ctx.state !== "running") void ctx.resume();
  startMusic();
}

/** Connect a sound to the desk: straight through, plus some of the room, placed left or right. */
function toDesk(node: AudioNode, wet: number, pan: number) {
  const place = ctx!.createStereoPanner();
  place.pan.value = pan;
  const send = ctx!.createGain();
  send.gain.value = wet;
  node.connect(place).connect(master!);
  place.connect(send).connect(room!);
}

const toBuffer = (sound: Sound) => {
  const buffer = ctx!.createBuffer(1, sound.length, RATE);
  buffer.copyToChannel(sound, 0);
  return buffer;
};

/* ---------- Music ---------- */

const PLACE: Record<Layer, [wet: number, pan: number]> = {
  workshop: [0.25, 0.3], drums: [0.12, 0], bass: [0, 0], keys: [0.4, -0.15], guitar: [0.25, -0.45], tune: [0.35, 0.25],
};
const parts = new Map<Layer, Sound>();
const faders = new Map<Layer, GainNode>();
let startedAt = 0; // on the audio clock; every layer counts from here so they stay in time
let scene = "intro";

let track: Track | null = null; // a supplied track, if there is one
let song: { data?: ArrayBuffer; fader?: GainNode } = {};
/** Play a supplied track instead of ELi's own theme. Call before prepareMusic(). */
export const setTrack = (t: Track | undefined) => { track = t ?? null; };

let preparing = false;
/** Get the music ready ahead of the first tap. Safe to call more than once. */
export function prepareMusic() {
  if (preparing) return;
  preparing = true;
  if (track) {
    void fetch(track.src)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`Music: ${r.status}`))))
      .then((data) => { song = { data }; startMusic(); })
      .catch(() => { track = null; preparing = false; prepareMusic(); }); // fall back to our own theme
    return;
  }
  void renderLayers((layer, sound) => {
    parts.set(layer, sound);
    startMusic();
  });
}

/** Start whichever layers are ready. Late ones join in at the right place in the loop. */
function startMusic() {
  if (!ctx || muted) return;
  prepareMusic();
  if (song.data) {
    const audio = ctx;
    const fader = (song.fader = audio.createGain());
    fader.gain.value = 0;
    fader.connect(master!);
    const data = song.data;
    song.data = undefined;
    const loop = track?.loop;
    void audio.decodeAudioData(data).then((buffer) => {
      const src = audio.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      if (loop) [src.loopStart, src.loopEnd] = loop;
      src.connect(fader);
      src.start();
      mixScene();
    }).catch(() => { track = null; song = {}; preparing = false; prepareMusic(); });
    return;
  }
  if (!parts.size) return;
  startedAt ||= ctx.currentTime + 0.08;
  for (const [layer, sound] of parts) {
    const fader = ctx.createGain();
    fader.gain.value = 0;
    toDesk(fader, ...PLACE[layer]);
    const src = ctx.createBufferSource();
    src.buffer = toBuffer(sound);
    src.loop = true;
    src.connect(fader);
    const when = Math.max(startedAt, ctx.currentTime + 0.05);
    src.start(when, (when - startedAt) % src.buffer.duration);
    faders.set(layer, fader);
    parts.delete(layer); // the audio engine has its own copy now
  }
  mixScene();
}

function mixScene() {
  if (!ctx) return;
  // A finished track can't be split into layers, so it only eases back for the gentle pages.
  song.fader?.gain.setTargetAtTime(scene === "gentle" ? 0.3 : 0.6, ctx.currentTime, 0.5);
  for (const [layer, fader] of faders) fader.gain.setTargetAtTime(SCENES[scene][layer] * MUSIC_LEVEL, ctx.currentTime, 0.5);
}

/** Bring layers in and out to suit where we are in the story (see SCENES in music.ts). */
export function setScene(name: string) {
  scene = name in SCENES ? name : "growth";
  mixScene();
}

// Go quiet when the visitor switches app or locks their phone, and pick up where it left off.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void ctx?.suspend();
    else void ctx?.resume();
  });
}

/* ---------- Tap sounds ---------- */

const hits = new Map<string, AudioBuffer>();
function hit(key: string, sound: () => Sound, gain: number, delay = 0) {
  if (!ctx || muted) return;
  let buffer = hits.get(key);
  if (!buffer) hits.set(key, (buffer = toBuffer(sound())));
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const level = ctx.createGain();
  level.gain.value = gain;
  toDesk(src.connect(level), 0.3, 0);
  src.start(ctx.currentTime + delay);
}
const pluck = (midi: number, gain = 0.45, delay = 0) => hit(`g${midi}`, () => guitar(midi, 1.1), gain, delay);
/** The theme's three rising notes: E - L - i. */
const eli = (gain: number) => track ? undefined : [72, 77, 81].forEach((n, i) => pluck(n, gain, 0.05 + i * 0.13));

let tap = 0;
export const sfx = {
  /** Next screen: the next note of the ELi tune. Tap through the story and you play it. */
  next: () => {
    // Over someone else's song our notes would clash, so taps become a light knock.
    if (track) hit("hammer", hammer, 0.3);
    else pluck(TAP_NOTES[tap++ % TAP_NOTES.length]);
  },
  /** Previous screen: a hammer tap, and the tune steps back a note. */
  back: () => { tap = Math.max(0, tap - 1); hit("hammer", hammer, 0.5); },
  /** A new month: a talking drum calls it in. */
  month: () => {
    hit("up", () => talkingDrum(150, 240), 0.6);
    hit("up", () => talkingDrum(150, 240), 0.5, 0.14);
    hit("down", () => talkingDrum(240, 150), 0.6, 0.28);
    eli(0.25);
  },
  /** A number landing: the last click of the ratchet, then a spanner rings. */
  stat: () => {
    hit("ratchet", () => ratchet(5, 0.03), 0.35);
    hit("ring", () => spanner(1396.9, 0.9), 0.3, 0.16);
  },
  /** Something opened or tapped. */
  pop: () => hit("up", () => talkingDrum(150, 240), 0.6),
  /** Celebration: E - L - i on the guitar, and every spanner in the box. */
  win: () => {
    eli(0.35);
    [1046.5, 1396.9, 1760].forEach((f, i) => hit(`s${f}`, () => spanner(f, 0.9), 0.18, 0.44 + i * 0.07));
  },
};
export type SoundName = keyof typeof sfx;
