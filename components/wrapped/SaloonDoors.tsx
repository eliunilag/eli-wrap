"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSurprise } from "@/lib/surprises";
import { useMotionPref } from "@/lib/motion-pref";
import { track } from "@/lib/analytics";

/**
 * The way in: a pair of pink saloon doors under the "ELI Town" sign.
 * Push them (tap, click, drag or Enter) and they swing open, then the scene
 * rushes towards you and the year begins. Skipped when someone arrives on a
 * chapter link (#hash). "Ride again" in the finale closes the doors again
 * (window event "eli-wrapped:rewrap").
 */
type Stage = "closed" | "open" | "gone";

export function SaloonDoors() {
  const [stage, setStage] = useState<Stage>("closed");
  const { burst, toast } = useSurprise();
  const { reduced } = useMotionPref();
  const doorsButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (location.hash && location.hash !== "#opening") setStage("gone");
    const rewrap = () => setStage("closed");
    addEventListener("eli-wrapped:rewrap", rewrap);
    return () => removeEventListener("eli-wrapped:rewrap", rewrap);
  }, []);

  // Lock scrolling while the doors are shut; keyboard shortcuts check data-unwrap.
  useEffect(() => {
    const shut = stage === "closed";
    document.documentElement.style.overflow = shut ? "hidden" : "";
    document.documentElement.dataset.unwrap = shut ? "wrapped" : "open";
    if (shut) doorsButton.current?.focus({ preventScroll: true });
    return () => { document.documentElement.style.overflow = ""; };
  }, [stage]);

  const push = useCallback(() => {
    if (stage !== "closed") return;
    setStage("open");
    track("unwrap_open");
    setTimeout(() => burst({ x: innerWidth / 2, y: innerHeight * 0.55, kind: "stars", count: 90, power: 1.2 }), 250);
    setTimeout(() => {
      setStage("gone");
      document.querySelector<HTMLElement>("#opening [data-chapter-heading]")?.focus({ preventScroll: true });
    }, reduced ? 250 : 1500);
  }, [stage, burst, reduced]);

  if (stage === "gone") return null;
  const open = stage === "open";

  return (
    <motion.div
      id="unwrap"
      className="fixed inset-0 z-[90] overflow-hidden bg-eli-charcoal text-white"
      animate={open ? { opacity: 0 } : { opacity: 1 }}
      transition={{ delay: open ? 0.9 : 0, duration: 0.5 }}
    >
      <noscript><style>{"#unwrap{display:none}"}</style></noscript>
      <NightSky />

      {/* Everything zooms towards you as the doors open */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-end"
        animate={open ? { scale: 1.9, y: "8%" } : { scale: 1, y: "0%" }}
        transition={{ delay: open ? 0.45 : 0, duration: 1, ease: [0.7, 0, 0.3, 1] }}
        style={{ transformOrigin: "50% 70%" }}
      >
        <AnimatePresence>
          {!open && (
            <motion.div exit={{ opacity: 0, y: -20 }} className="absolute inset-x-0 top-[9%] px-6 text-center">
              <p className="eyebrow text-eli-yellow">Howdy, partner</p>
              <p className="mt-3 text-lg font-medium text-white/85 sm:text-xl">Push the doors to come on in.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hanging sign */}
        <motion.div
          className="relative mb-6 origin-top"
          animate={open ? { rotate: 0 } : { rotate: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          <div className="mx-auto flex w-40 justify-between px-6" aria-hidden>
            <span className="block h-8 w-0.5 bg-white/70" />
            <span className="block h-8 w-0.5 bg-white/70" />
          </div>
          <div className="plank bg-eli-pink px-10 pb-3 pt-4 text-center">
            <p className="display text-white [--display-size:clamp(2.2rem,6vw,3.6rem)]">ELI Town</p>
            <p className="eyebrow -mt-1 text-[0.65rem] text-white/85">Est. by the Engineering Ladies</p>
          </div>
        </motion.div>

        {/* Doorway: warm light behind the doors */}
        <div className="relative h-[min(56dvh,520px)] w-[min(86vw,440px)]">
          <div aria-hidden className="absolute inset-x-[4%] bottom-0 top-[8%] rounded-t-[2rem] bg-[radial-gradient(ellipse_at_50%_70%,#f1f333_0%,#ff8aa3_45%,#7340ea_100%)] opacity-90" />
          <button
            ref={doorsButton}
            type="button"
            onClick={push}
            disabled={open}
            aria-label="Push open the saloon doors"
            className="absolute inset-x-0 bottom-[6%] top-[22%] flex cursor-pointer justify-center [perspective:900px]"
          >
            <Door side="left" open={open} />
            <Door side="right" open={open} />
          </button>
        </div>
        {/* Boardwalk */}
        <div aria-hidden className="h-[6dvh] w-full border-t-[3px] border-eli-charcoal bg-[repeating-linear-gradient(90deg,#3a2a35_0_60px,#2f2230_60px_64px)]" />
      </motion.div>

      {!open && (
        <motion.p
          aria-hidden
          className="pointer-events-none absolute bottom-[9dvh] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-sm font-bold text-eli-charcoal"
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 1.3 }}
        >
          Tap the doors 👆🏾
        </motion.p>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => { setStage("gone"); toast("Sneaking in the back door? We see you. 🤠"); }}
          className="absolute bottom-5 right-5 z-30 rounded-full border-2 border-white/80 px-4 py-2 text-sm font-bold hover:bg-white hover:text-eli-charcoal"
        >
          Skip
        </button>
      )}
    </motion.div>
  );
}

function Door({ side, open }: { side: "left" | "right"; open: boolean }) {
  const left = side === "left";
  return (
    <motion.span
      aria-hidden
      className="relative block h-full w-1/2"
      style={{ transformOrigin: left ? "0% 50%" : "100% 50%" }}
      animate={
        open
          ? { rotateY: left ? [0, -105, -80, -98, -90] : [0, 105, 80, 98, 90] }
          : { rotateY: left ? [0, -6, 0] : [0, 6, 0] }
      }
      transition={open ? { duration: 1.1, ease: "easeOut" } : { repeat: Infinity, duration: 3.2, ease: "easeInOut", delay: left ? 0 : 0.15 }}
    >
      <svg viewBox="0 0 200 300" preserveAspectRatio="none" className={`size-full ${left ? "" : "-scale-x-100"}`}>
        {/* Door with the classic curved top (higher at the hinge) */}
        <path d="M6 40 Q 100 -6 194 70 L194 294 L6 294 Z" fill="#de3054" stroke="#242423" strokeWidth="6" strokeLinejoin="round" />
        {/* Louvre panel */}
        <rect x="34" y="98" width="132" height="120" rx="8" fill="#b81f43" stroke="#242423" strokeWidth="5" />
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1="40" x2="160" y1={112 + i * 15} y2={112 + i * 15} stroke="#242423" strokeWidth="4" strokeLinecap="round" />
        ))}
        {/* Lower panel with a little star */}
        <rect x="34" y="232" width="132" height="44" rx="8" fill="#b81f43" stroke="#242423" strokeWidth="5" />
        <path d="M100 240 L104 251 L115 254 L104 257 L100 268 L96 257 L85 254 L96 251 Z" fill="#f1f333" stroke="#242423" strokeWidth="2.5" />
      </svg>
    </motion.span>
  );
}

/** Night sky with twinkling stars and a crescent moon. */
export function NightSky({ className = "" }: { className?: string }) {
  const stars = Array.from({ length: 36 }, (_, i) => ({
    x: (i * 37) % 100,
    y: (i * 53) % 60,
    s: 2 + (i % 3),
    d: (i % 7) * 0.4,
  }));
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 -z-0 bg-[linear-gradient(180deg,#1b1530_0%,#3b1f5c_55%,#7a2a5a_100%)] ${className}`}>
      {stars.map((s, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }}
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{ repeat: Infinity, duration: 2.4, delay: s.d }}
        />
      ))}
      <div className="absolute right-[12%] top-[10%] size-16 rounded-full shadow-[inset_-14px_6px_0_0_#f1f333] sm:size-20" />
    </div>
  );
}
