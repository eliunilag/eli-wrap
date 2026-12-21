"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useSurprise } from "@/lib/surprises";
import { useMotionPref } from "@/lib/motion-pref";
import { track } from "@/lib/analytics";

/**
 * The way in, Wrapped style: stacked bands of brand colour with
 * "Your ELI Wrapped is ready." Tap (or Enter) and the bands sweep away one by
 * one to reveal the story. Skipped when someone arrives on a chapter link
 * (#hash). "Watch it again" in the finale brings it back
 * (window event "eli-wrapped:rewrap").
 */
type Stage = "closed" | "open" | "gone";

const bands = ["#de3054", "#7340ea", "#f1f333", "#ff611e", "#90a8ed"];

export function Intro() {
  const [stage, setStage] = useState<Stage>("closed");
  const { burst, toast } = useSurprise();
  const { reduced } = useMotionPref();
  const start = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (location.hash && location.hash !== "#opening") setStage("gone");
    const rewrap = () => setStage("closed");
    addEventListener("eli-wrapped:rewrap", rewrap);
    return () => removeEventListener("eli-wrapped:rewrap", rewrap);
  }, []);

  // Lock scrolling while the intro is up; keyboard shortcuts check data-unwrap.
  useEffect(() => {
    const shut = stage === "closed";
    document.documentElement.style.overflow = shut ? "hidden" : "";
    document.documentElement.dataset.unwrap = shut ? "wrapped" : "open";
    if (shut) start.current?.focus({ preventScroll: true });
    return () => { document.documentElement.style.overflow = ""; };
  }, [stage]);

  const go = useCallback(() => {
    if (stage !== "closed") return;
    setStage("open");
    track("unwrap_open");
    setTimeout(() => burst({ x: innerWidth / 2, y: innerHeight * 0.5, count: 110, power: 1.3 }), 350);
    setTimeout(() => {
      setStage("gone");
      document.querySelector<HTMLElement>("#opening [data-chapter-heading]")?.focus({ preventScroll: true });
    }, reduced ? 200 : 1300);
  }, [stage, burst, reduced]);

  if (stage === "gone") return null;
  const open = stage === "open";

  return (
    <div id="unwrap" className="fixed inset-0 z-[90] overflow-hidden bg-eli-charcoal">
      <noscript><style>{"#unwrap{display:none}"}</style></noscript>

      {/* Colour bands that sweep off to alternate sides */}
      <div aria-hidden className="absolute inset-0 flex flex-col">
        {bands.map((c, i) => (
          <motion.div
            key={c}
            className="flex-1"
            style={{ background: c }}
            initial={{ x: i % 2 ? "100%" : "-100%" }}
            animate={{ x: open ? (i % 2 ? "-105%" : "105%") : "0%" }}
            transition={{ duration: open ? 0.7 : 0.6, delay: open ? i * 0.08 : 0.1 + i * 0.07, ease: [0.76, 0, 0.24, 1] }}
          />
        ))}
      </div>

      <motion.button
        ref={start}
        type="button"
        onClick={go}
        disabled={open}
        aria-label="Start ELI Wrapped"
        className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center px-6 text-center"
        animate={open ? { opacity: 0, scale: 1.15 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <motion.span
          className="rounded-[2rem] bg-eli-charcoal px-7 py-8 text-white shadow-[8px_8px_0_#f1f333] sm:px-12"
          initial={{ scale: 0.6, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: -3, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.55 }}
        >
          <span className="eyebrow block text-eli-yellow">ELI Wrapped</span>
          <span className="display mt-3 block [--display-size:clamp(2.6rem,9vw,6rem)]">Your 100 days<br />are ready.</span>
          <motion.span
            className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-lg font-bold text-eli-charcoal"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
          >
            Tap to start
          </motion.span>
        </motion.span>
      </motion.button>

      {!open && (
        <button
          type="button"
          onClick={() => { setStage("gone"); toast("Skipping the intro? Bold. We like it. 😎"); }}
          className="absolute bottom-5 right-5 z-30 rounded-full bg-eli-charcoal px-4 py-2 text-sm font-bold text-white"
        >
          Skip
        </button>
      )}
    </div>
  );
}
