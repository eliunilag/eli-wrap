"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Edition } from "@/content/schema";
import { sfx } from "@/lib/sound";
import { HiddenGear, useSurprise } from "@/lib/surprises";
import { track } from "@/lib/analytics";

const hex: Record<string, string> = {
  "bg-eli-yellow": "#f1f333", "bg-white": "#ffffff", "bg-eli-pink": "#de3054", "bg-eli-purple": "#7340ea", "bg-eli-teal": "#23a094",
};

type Gift = { big?: string; small: string; paper: string; ribbon: string };

/**
 * ELiMAS: a pile of presents. Tap each one to open it; the facts are inside.
 * Very little text on screen until the visitor plays.
 */
export function Gifts({ elimas }: { elimas: Edition["moments"]["elimas"] }) {
  // Four facts, five empty boxes that just burst with confetti, mixed up.
  const empty = (paper: string, ribbon: string): Gift => ({ small: "", paper, ribbon });
  const gifts: Gift[] = [
    { big: `${elimas.gifts}+`, small: "gifts", paper: "bg-eli-pink", ribbon: "bg-eli-yellow" },
    empty("bg-eli-purple", "bg-eli-yellow"),
    { big: String(elimas.sponsors), small: "sponsors", paper: "bg-white", ribbon: "bg-eli-purple" },
    empty("bg-white", "bg-eli-pink"),
    empty("bg-eli-teal", "bg-eli-yellow"),
    { big: String(elimas.girls), small: "girls came", paper: "bg-eli-purple", ribbon: "bg-eli-pink" },
    empty("bg-eli-pink", "bg-white"),
    { big: elimas.giftsEach, small: "gifts each", paper: "bg-eli-teal", ribbon: "bg-white" },
    empty("bg-white", "bg-eli-purple"),
  ];
  const [opened, setOpened] = useState<boolean[]>(() => gifts.map(() => false));
  const { burst, toast } = useSurprise();
  const count = opened.filter(Boolean).length;

  const latest = useRef(opened);
  const open = (i: number, el: HTMLElement) => {
    if (latest.current[i]) return;
    const next = latest.current.map((o, j) => o || j === i);
    latest.current = next;
    setOpened(next);
    sfx.pop();
    const r = el.getBoundingClientRect();
    const isEmpty = !gifts[i].big;
    burst({ x: r.left + r.width / 2, y: r.top + r.height / 3, count: isEmpty ? 90 : 40, power: isEmpty ? 1.3 : 1 });
    track("surprise", { what: "elimas_gift" });
    if (next.every(Boolean)) {
      setTimeout(() => {
        sfx.win();
        burst({ x: innerWidth / 2, y: innerHeight / 2, count: 180, power: 1.5 });
        toast("You opened them all! Merry ELiMAS! 🎄");
      }, 400);
    }
  };

  return (
    <>
      <HiddenGear id="elimas" className="right-[5%] top-[13%]" />
      <p className="text-2xl font-bold">Go on, open them 🎁</p>
      <p className="mt-1 text-sm font-medium text-eli-charcoal/60" aria-live="polite">
        {count === 0 ? "Tap a present" : `${count} of ${gifts.length} opened`}
      </p>
      <ul data-interactive className="mt-6 grid w-full grid-cols-3 gap-x-3 gap-y-5">
        {gifts.map((g, i) => (
          <li key={i}>
            <Present gift={g} index={i} opened={opened[i]} onOpen={(el) => open(i, el)} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Present({ gift, index, opened, onOpen }: { gift: Gift; index: number; opened: boolean; onOpen: (el: HTMLElement) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const dark = gift.paper === "bg-eli-purple" || gift.paper === "bg-eli-pink";
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => ref.current && onOpen(ref.current)}
      aria-label={opened ? (gift.big ? `${gift.big} ${gift.small}` : "Empty, just confetti!") : "Open this present"}
      className="relative block aspect-square w-full cursor-pointer"
      initial={{ opacity: 0, y: 40, rotate: 0 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      animate={opened ? { rotate: 0 } : { rotate: [-2, 2, -2] }}
      transition={{
        opacity: { delay: index * 0.06 },
        y: { type: "spring", stiffness: 200, damping: 14, delay: index * 0.06 },
        rotate: { repeat: Infinity, duration: 1.6 + (index % 3) * 0.3, ease: "easeInOut" },
      }}
      whileHover={opened ? undefined : { scale: 1.06, y: -6 }}
      whileTap={opened ? undefined : { scale: 0.92 }}
    >
      {/* Box */}
      <div className={`absolute inset-x-[6%] bottom-0 top-[22%] overflow-hidden rounded-xl border-[3px] border-eli-charcoal ${gift.paper}`}>
        <div className={`absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2 border-x-[3px] border-eli-charcoal ${gift.ribbon}`} />
        <AnimatePresence>
          {opened && gift.big && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className={`absolute inset-0 flex flex-col items-center justify-center p-2 text-center ${gift.paper} ${dark ? "text-white" : "text-eli-charcoal"}`}
            >
              {gift.big && <span className="text-[clamp(1.5rem,7vw,2.2rem)] font-bold leading-none tracking-tight">{gift.big}</span>}
              <span className={`${gift.big ? "mt-0.5 text-xs" : "text-sm"} font-bold leading-tight`}>{gift.small}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* Lid + bow: flies off when opened */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 top-[12%] h-[16%]"
        animate={opened ? { y: -90, x: index % 2 ? 50 : -50, rotate: index % 2 ? 35 : -35, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 12 }}
      >
        <div className={`absolute inset-0 rounded-lg border-[3px] border-eli-charcoal ${gift.paper}`}>
          <div className={`absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2 border-x-[3px] border-eli-charcoal ${gift.ribbon}`} />
        </div>
        <svg viewBox="0 0 80 40" className="absolute -top-[95%] left-1/2 w-[42%] -translate-x-1/2">
          <path d="M40 34 C25 5, 2 8, 6 26 C9 38, 30 36, 40 34 Z M40 34 C55 5, 78 8, 74 26 C71 38, 50 36, 40 34 Z" fill={hex[gift.ribbon]} stroke="#242423" strokeWidth="3" />
          <circle cx="40" cy="33" r="6" fill="#242423" />
        </svg>
      </motion.div>
    </motion.button>
  );
}
