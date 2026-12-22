"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue } from "motion/react";
import { ChevronLeft, ChevronRight, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useMotionPref } from "@/lib/motion-pref";
import { isMuted, onMutedChange, prepareMusic, setMuted, setScene, setTrack, sfx, unlockSound } from "@/lib/sound";
import { track } from "@/lib/analytics";
import { ScreenProgress } from "./progress";
import { Sweep, usePreloadArt } from "./Friends";
import type { Track } from "@/content/schema";
import type { Screen } from "./screens";

/** Themes reuse the brand pairings in globals.css (.theme-*). */
const darkThemes = new Set(["pink", "purple"]);

/**
 * The story player: one idea per screen, Spotify Wrapped / Instagram stories style.
 *  - Tap the right of the screen (or →, Space) for the next screen, the left third (or ←) to go back.
 *  - Taps on buttons, presents, avatars etc. ([data-interactive]) never change screen.
 *  - Progress bars at the top, one per part of the story.
 *  - Each screen gets a fresh 0→1 progress value for its entrance animation.
 *  - The URL hash follows the screen, so a link can open on any screen.
 */
export function Story({ screens, music }: { screens: Screen[]; music?: Track }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [muted, setMutedState] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const { reduced } = useMotionPref();
  const progress = useMotionValue(0);
  const live = useRef<HTMLParagraphElement>(null);
  const screen = screens[i];
  usePreloadArt();
  // Sweep the colours across only when moving forward into a new part.
  const newPart = dir > 0 && i > 0 && screens[i - 1].part !== screen.part;

  // Open on the screen named in the link (#october-intro), after hydration.
  useEffect(() => {
    const id = location.hash.slice(1);
    const at = screens.findIndex((s) => s.id === id);
    if (at > 0) setI(at);
    setMutedState(isMuted());
    setTrack(music);
    if (!isMuted()) prepareMusic();
    return onMutedChange(setMutedState);
  }, [screens, music]);

  // Per-screen: entrance progress, URL, analytics, "tap to continue" hint.
  useEffect(() => {
    progress.set(0);
    setScene(screen.scene ?? screen.part);
    const a = animate(progress, 1, { duration: reduced ? 0.01 : screen.duration ?? 2.4, ease: "linear" });
    history.replaceState(null, "", `#${screen.id}`);
    track("chapter_view", { chapter: screen.id });
    setShowHint(false);
    const t = setTimeout(() => setShowHint(true), i === 0 ? 1200 : 3500);
    return () => { a.stop(); clearTimeout(t); };
  }, [i, screen, progress, reduced]);

  const go = useCallback((to: number) => {
    unlockSound();
    const n = Math.max(0, Math.min(screens.length - 1, to));
    if (n === i) return;
    setDir(n > i ? 1 : -1);
    const s = screens[n];
    if (n < i) sfx.back();
    else sfx[s.sound ?? "next"]();
    setI(n);
  }, [i, screens]);
  const next = useCallback(() => go(i + 1), [go, i]);
  const prev = useCallback(() => go(i - 1), [go, i]);

  // Keyboard: → / Space / Enter next, ← back. Not while a dialog (gear prize) is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea")) return;
      if (e.key === "ArrowRight" || e.key === " " || (e.key === "Enter" && !t?.closest("button, a"))) {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    unlockSound(); // any tap may be the first one, e.g. when a link opens mid-story
    if ((e.target as HTMLElement).closest("button, a, input, [data-interactive]")) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) prev();
    else next();
  };

  // Progress bars: one per part of the story.
  const parts = useMemo(() => {
    const order: string[] = [];
    screens.forEach((s) => { if (!order.includes(s.part)) order.push(s.part); });
    return order.map((p) => {
      const idx = screens.map((s, k) => (s.part === p ? k : -1)).filter((k) => k >= 0);
      return { part: p, first: idx[0], last: idx[idx.length - 1], count: idx.length };
    });
  }, [screens]);

  const dark = darkThemes.has(screen.theme);

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"}>
      <div className="fixed inset-0 bg-[#dbe3f9]">
        {/* Soft brand glow around the phone-sized frame on big screens */}
        <div aria-hidden className="absolute inset-0 hidden place-items-center sm:grid">
          <div className="blob size-[70vmin] opacity-40 blur-3xl" />
        </div>

        <div
          className={`theme-${screen.theme} relative isolate mx-auto flex h-dvh w-full max-w-[480px] select-none flex-col overflow-hidden transition-colors duration-500 sm:my-[2dvh] sm:h-[96dvh] sm:rounded-[2rem] sm:shadow-2xl`}
          onClick={onTap}
        >
          {/* Top: progress + controls */}
          <div className="relative z-30 px-3 pt-3">
            <div className="flex gap-1" aria-hidden>
              {parts.map((p) => {
                const fill = i > p.last ? 1 : i < p.first ? 0 : (i - p.first + 1) / p.count;
                return (
                  <div key={p.part} className={`h-1 flex-1 overflow-hidden rounded-full ${dark ? "bg-white/30" : "bg-eli-charcoal/20"}`}>
                    <motion.div
                      className={`h-full rounded-full ${dark ? "bg-white" : "bg-eli-charcoal"}`}
                      initial={false}
                      animate={{ width: `${fill * 100}%` }}
                      transition={{ duration: 0.35 }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-bold opacity-80">{screen.partLabel}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => { unlockSound(); setMuted(!muted); if (muted) sfx.pop(); }}
                  aria-label={muted ? "Turn sound on" : "Turn sound off"}
                  className="grid size-10 place-items-center rounded-full"
                >
                  {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
                </button>
                {i > 0 && (
                  <button type="button" onClick={() => go(0)} aria-label="Start again" className="grid size-10 place-items-center rounded-full">
                    <RotateCcw className="size-5" aria-hidden />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* The screen */}
          <ScreenProgress.Provider value={progress}>
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.main
                key={screen.id}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 60, rotate: d * 3, scale: 0.94 }),
                  center: { opacity: 1, x: 0, rotate: 0, scale: 1 },
                  exit: (d: number) => ({ opacity: 0, x: d * -60, rotate: d * -3, scale: 0.94 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-1 flex-col items-center justify-center px-6 pb-14 text-center"
              >
                {screen.render({ next, go })}
              </motion.main>
            </AnimatePresence>
          </ScreenProgress.Provider>

          {newPart && !reduced && <Sweep key={screen.id} />}

          {/* "Tap to continue" until they get the hang of it */}
          <AnimatePresence>
            {showHint && i < screens.length - 1 && (i < 4 || screen.hint) && (
              <motion.p
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <span className={`flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold ${dark ? "bg-white text-eli-charcoal" : "bg-eli-purple text-white"}`}>
                  {i === 0 ? "Tap anywhere to start" : "Tap to continue"}
                  <motion.span animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                    <ChevronRight className="size-4" />
                  </motion.span>
                </span>
              </motion.p>
            )}
          </AnimatePresence>

          {/* Screen readers / keyboard: explicit controls and the current screen's name */}
          <p ref={live} className="sr-only" aria-live="polite">{screen.label}. Screen {i + 1} of {screens.length}.</p>
        </div>

        {/* Big-screen arrows beside the frame */}
        <button
          type="button"
          onClick={prev}
          disabled={i === 0}
          aria-label="Previous screen"
          className="absolute left-[calc(50%-300px)] top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-eli-charcoal disabled:opacity-30 sm:grid"
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <button
          type="button"
          onClick={next}
          disabled={i === screens.length - 1}
          aria-label="Next screen"
          className="absolute right-[calc(50%-300px)] top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-eli-charcoal disabled:opacity-30 sm:grid"
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>
    </MotionConfig>
  );
}
