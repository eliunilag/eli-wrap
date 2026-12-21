"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSurprise } from "@/lib/surprises";
import { useMotionPref } from "@/lib/motion-pref";
import { track } from "@/lib/analytics";

/**
 * The actual unwrap. The whole screen is a wrapped present:
 *   1. pull the ribbon tail (or tap the bow / press Enter) to untie it,
 *   2. tap three times to tear the paper open,
 *   3. confetti, and the year is revealed underneath.
 * Skipped when someone arrives on a chapter link (#hash). "Replay" in the finale
 * wraps it up again (window event "eli-wrapped:rewrap").
 */
type Stage = "tied" | "untied" | "open" | "gone";
const TEARS_TO_OPEN = 3;
const rips = ["Rrrip!", "Riiip!", "RRRIP!"];

// Pink wrapping paper with brand stars and dots (tile).
const paper =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cpath d='M35 15 L40 30 L55 35 L40 40 L35 55 L30 40 L15 35 L30 30Z' fill='%23f1f333' stroke='%23242423' stroke-width='2'/%3E%3Cpath d='M105 85 L109 97 L121 101 L109 105 L105 117 L101 105 L89 101 L101 97Z' fill='%23ffffff' stroke='%23242423' stroke-width='2'/%3E%3Ccircle cx='105' cy='30' r='6' fill='%237340ea' stroke='%23242423' stroke-width='2'/%3E%3Ccircle cx='35' cy='105' r='6' fill='%2390a8ed' stroke='%23242423' stroke-width='2'/%3E%3C/svg%3E\"), #de3054";

function zigzag(side: "left" | "right") {
  const teeth = 22;
  const pts: string[] = [];
  for (let i = 0; i <= teeth; i++) {
    const y = (i / teeth) * 100;
    const inner = (i % 2 === 0) === (side === "left");
    pts.push(side === "left" ? `${inner ? "calc(100% - 36px)" : "100%"} ${y}%` : `${inner ? "36px" : "0px"} ${y}%`);
  }
  return side === "left"
    ? `polygon(0 0, ${pts.join(", ")}, 0 100%)`
    : `polygon(100% 0, 100% 100%, ${pts.reverse().join(", ")})`;
}

export function Unwrap() {
  const [stage, setStage] = useState<Stage>("tied");
  const [tears, setTears] = useState(0);
  const [pops, setPops] = useState<{ id: number; x: number; y: number; text: string; r: number }[]>([]);
  const { burst, toast } = useSurprise();
  const { reduced } = useMotionPref();
  const tearButton = useRef<HTMLButtonElement>(null);
  const bowButton = useRef<HTMLButtonElement>(null);

  // Arriving via a chapter link? Skip straight in.
  useEffect(() => {
    if (location.hash && location.hash !== "#opening") setStage("gone");
    const rewrap = () => { setTears(0); setPops([]); setStage("tied"); };
    addEventListener("eli-wrapped:rewrap", rewrap);
    return () => removeEventListener("eli-wrapped:rewrap", rewrap);
  }, []);

  // Lock scrolling while wrapped.
  useEffect(() => {
    const wrapped = stage === "tied" || stage === "untied";
    document.documentElement.style.overflow = wrapped ? "hidden" : "";
    document.documentElement.dataset.unwrap = wrapped ? "wrapped" : "open";
    if (stage === "tied") bowButton.current?.focus({ preventScroll: true });
    if (stage === "untied") tearButton.current?.focus({ preventScroll: true });
    return () => { document.documentElement.style.overflow = ""; };
  }, [stage]);

  const untie = useCallback(() => {
    if (stage !== "tied") return;
    setStage("untied");
    track("unwrap_untie");
  }, [stage]);

  const finish = useCallback(() => {
    setStage("open");
    burst({ x: innerWidth / 2, y: innerHeight / 2, count: 220, power: 1.7 });
    setTimeout(() => burst({ x: innerWidth * 0.2, y: innerHeight * 0.7, count: 70 }), 250);
    setTimeout(() => burst({ x: innerWidth * 0.8, y: innerHeight * 0.7, count: 70 }), 450);
    setTimeout(() => {
      setStage("gone");
      document.querySelector<HTMLElement>("#opening [data-chapter-heading]")?.focus({ preventScroll: true });
    }, reduced ? 200 : 1100);
    track("unwrap_open");
  }, [burst, reduced]);

  const tear = (e: React.MouseEvent | React.KeyboardEvent) => {
    if (stage !== "untied") return;
    const n = tears + 1;
    const x = "clientX" in e && e.clientX ? e.clientX : innerWidth / 2;
    const y = "clientY" in e && e.clientY ? e.clientY : innerHeight / 2;
    setPops((p) => [...p, { id: Date.now(), x, y, text: rips[n - 1] ?? "Rip!", r: (Math.random() - 0.5) * 30 }]);
    burst({ x, y, count: 14, kind: "confetti", power: 0.5 });
    if (n >= TEARS_TO_OPEN) finish();
    else setTears(n);
  };

  const skip = () => {
    setStage("gone");
    toast("Skipped the unwrapping? We'll allow it. 😌");
  };

  if (stage === "gone") return null;
  const gap = stage === "open" ? 0 : tears * 22;

  return (
    <div id="unwrap" className="fixed inset-0 z-[90] overflow-hidden" aria-label="A present for you: unwrap ELI Wrapped 2026">
      <noscript><style>{"#unwrap{display:none}"}</style></noscript>

      {/* Paper: two halves that tear apart */}
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden
          className="absolute inset-y-0 w-[calc(50%+36px)] border-eli-charcoal"
          style={{ [side]: 0, background: paper, backgroundSize: "140px 140px", clipPath: zigzag(side) }}
          animate={
            stage === "open"
              ? { x: side === "left" ? "-110%" : "110%", rotate: side === "left" ? -10 : 10, opacity: reduced ? 0 : 1 }
              : stage === "untied"
                ? { x: side === "left" ? -gap : gap, rotate: 0, ...(tears ? { y: [0, -6, 4, 0] } : {}) }
                : { x: 0 }
          }
          transition={stage === "open" ? { duration: 0.9, ease: [0.7, 0, 0.3, 1] } : { type: "spring", stiffness: 300, damping: 15 }}
        />
      ))}

      {/* Ribbons */}
      <motion.div aria-hidden className="absolute inset-x-0 top-1/2 h-14 -translate-y-1/2 border-y-[3px] border-eli-charcoal bg-eli-yellow sm:h-16"
        animate={stage === "tied" ? { scaleX: 1 } : { scaleX: 0, opacity: 0 }} transition={{ duration: 0.5, ease: "easeIn" }} />
      <motion.div aria-hidden className="absolute inset-y-0 left-1/2 w-14 -translate-x-1/2 border-x-[3px] border-eli-charcoal bg-eli-yellow sm:w-16"
        animate={stage === "tied" ? { scaleY: 1 } : { scaleY: 0, opacity: 0 }} transition={{ duration: 0.5, ease: "easeIn", delay: 0.1 }} />

      {/* Bow + pull tail */}
      <AnimatePresence>
        {stage === "tied" && (
          <motion.div
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
            exit={{ y: "-120vh", rotate: 540, scale: 0.4, transition: { duration: 0.8, ease: "easeIn" } }}
          >
            <button
              ref={bowButton}
              type="button"
              onClick={untie}
              aria-label="Untie the ribbon"
              className="relative block cursor-pointer rounded-full"
            >
              <motion.span className="block" animate={{ rotate: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}>
                <Bow />
              </motion.span>
            </button>

            {/* Draggable ribbon tail */}
            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 240 }}
              dragElastic={0.15}
              dragSnapToOrigin
              onDrag={(_, info) => info.offset.y > 120 && untie()}
              className="absolute left-1/2 top-[70%] -ml-6 flex w-12 cursor-grab touch-none flex-col items-center active:cursor-grabbing"
              aria-hidden
            >
              <svg viewBox="0 0 48 130" className="w-12">
                <path d="M14 0 L34 0 L34 112 L24 100 L14 112 Z" fill="#f1f333" stroke="#242423" strokeWidth="3" strokeLinejoin="round" />
              </svg>
              <motion.span className="mt-1 whitespace-nowrap rounded-full bg-eli-charcoal px-3 py-1 text-sm font-bold text-white"
                animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.2 }}>
                Pull me ↓
              </motion.span>
            </motion.div>

            {/* Gift tag */}
            <motion.div
              className="eli-card absolute left-[115%] top-[-30%] hidden w-56 origin-top-left bg-white p-4 text-eli-charcoal sm:block"
              initial={{ rotate: 14 }} animate={{ rotate: [10, 16, 10] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              <p className="text-sm"><b>To:</b> everyone who made 2026</p>
              <p className="text-sm"><b>From:</b> Engineering Ladies Initiative</p>
              <p className="mt-2 text-xs font-medium text-eli-pink">Pull the ribbon to unwrap your year.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Headline on the paper */}
      <AnimatePresence>
        {stage === "tied" && (
          <motion.p
            exit={{ opacity: 0, y: -30 }}
            className="absolute inset-x-0 top-[12%] z-10 px-6 text-center text-3xl font-bold leading-tight text-white drop-shadow-[3px_3px_0_#242423] sm:text-5xl"
          >
            Psst… we got you something.
          </motion.p>
        )}
      </AnimatePresence>

      {/* Tear stage: the whole paper is the button */}
      {stage === "untied" && (
        <button
          ref={tearButton}
          type="button"
          onClick={tear}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), tear(e))}
          className="absolute inset-0 z-10 cursor-pointer outline-none"
          aria-label={`Tear the paper open (${TEARS_TO_OPEN - tears} more)`}
        >
          <motion.span
            key={tears}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="eli-card pointer-events-none absolute left-1/2 top-[18%] -translate-x-1/2 -rotate-2 whitespace-nowrap bg-eli-yellow px-5 py-2 text-xl font-bold text-eli-charcoal sm:text-2xl"
          >
            {tears === 0 ? "Now tap to tear it open!" : tears === 1 ? "Keep going…" : "One more!"}
          </motion.span>
        </button>
      )}

      {/* "Rrrip!" pops where you tapped */}
      {pops.map((p) => (
        <motion.span
          key={p.id}
          aria-hidden
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 text-3xl font-bold text-white drop-shadow-[3px_3px_0_#242423] sm:text-4xl"
          style={{ left: p.x, top: p.y, rotate: p.r }}
          initial={{ scale: 0.3, opacity: 1 }}
          animate={{ scale: 1.3, opacity: 0, y: -60 }}
          transition={{ duration: 0.9 }}
        >
          {p.text}
        </motion.span>
      ))}

      {stage !== "open" && (
        <button
          type="button"
          onClick={skip}
          className="absolute bottom-5 right-5 z-30 rounded-full border-2 border-eli-charcoal bg-white px-4 py-2 text-sm font-bold text-eli-charcoal hover:bg-eli-yellow"
        >
          Skip
        </button>
      )}
    </div>
  );
}

function Bow() {
  return (
    <svg viewBox="0 0 220 140" className="w-44 drop-shadow-[4px_4px_0_#242423] sm:w-56">
      <g fill="#f1f333" stroke="#242423" strokeWidth="5" strokeLinejoin="round">
        <path d="M110 70 C70 10, 10 5, 15 55 C20 100, 80 95, 110 70 Z" />
        <path d="M110 70 C150 10, 210 5, 205 55 C200 100, 140 95, 110 70 Z" />
        <path d="M100 75 L60 135 L80 128 L88 140 L108 80 Z" />
        <path d="M120 75 L160 135 L140 128 L132 140 L112 80 Z" />
      </g>
      <path d="M45 45 C60 40, 80 50, 95 65" fill="none" stroke="#242423" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      <path d="M175 45 C160 40, 140 50, 125 65" fill="none" stroke="#242423" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      <rect x="92" y="52" width="36" height="36" rx="10" fill="#de3054" stroke="#242423" strokeWidth="5" />
    </svg>
  );
}
