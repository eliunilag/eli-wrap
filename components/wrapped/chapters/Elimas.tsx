"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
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
export function Elimas({ elimas }: { elimas: Edition["moments"]["elimas"] }) {
  const gifts: Gift[] = [
    { big: `${elimas.gifts}+`, small: "gifts", paper: "bg-eli-pink", ribbon: "bg-eli-yellow" },
    { big: String(elimas.sponsors), small: "sponsors", paper: "bg-eli-purple", ribbon: "bg-eli-yellow" },
    { small: "🎄", paper: "bg-eli-purple", ribbon: "bg-eli-pink" },
    { big: String(elimas.girls), small: "girls came", paper: "bg-eli-yellow", ribbon: "bg-eli-pink" },
    { small: "Christmas came early 🎅🏾", paper: "bg-white", ribbon: "bg-eli-purple" },
    { big: elimas.giftsEach, small: "gifts each. Every girl won!", paper: "bg-eli-yellow", ribbon: "bg-eli-purple" },
    { small: "Thank you, sponsors! 💕", paper: "bg-white", ribbon: "bg-eli-pink" },
    { small: "A first for ELI ✨", paper: "bg-eli-pink", ribbon: "bg-eli-teal" },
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
    const r = el.getBoundingClientRect();
    burst({ x: r.left + r.width / 2, y: r.top + r.height / 3, count: 40 });
    track("surprise", { what: "elimas_gift" });
    if (next.every(Boolean)) {
      setTimeout(() => {
        burst({ x: innerWidth / 2, y: innerHeight / 2, count: 180, power: 1.5 });
        toast("You opened them all! Merry ELiMAS! 🎄");
      }, 400);
    }
  };

  return (
    <Chapter
      id="elimas"
      heading="The town's first ELiMAS."
      before={<p className="rule eyebrow mb-3 text-eli-pink">A first since ELI began</p>}
      headingClassName="display [--display-size:clamp(2.1rem,5.4vw,4.2rem)]"
      innerClassName="items-center text-center"
    >
      <HiddenGear id="elimas" className="right-[5%] top-[18%]" />
      <p className="mt-3 text-lg font-medium sm:text-xl">Presents for every girl in town. Go on, open them.</p>
      <p className="mt-1 text-sm font-medium text-eli-charcoal/60" aria-live="polite">
        {count === 0 ? "Tap a present 👇" : `${count} of ${gifts.length} opened`}
      </p>

      <ul className="mt-8 grid w-full max-w-4xl grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-6">
        {gifts.map((g, i) => (
          <li key={i}>
            <Present gift={g} index={i} opened={opened[i]} onOpen={(el) => open(i, el)} />
          </li>
        ))}
      </ul>
    </Chapter>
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
      aria-label={opened ? `${gift.big ?? ""} ${gift.small}` : "Open this present"}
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
          {opened && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className={`absolute inset-0 flex flex-col items-center justify-center p-2 text-center ${gift.paper} ${dark ? "text-white" : "text-eli-charcoal"}`}
            >
              {gift.big && <span className="text-[clamp(2rem,7vw,3.6rem)] font-bold leading-none tracking-tight">{gift.big}</span>}
              <span className={`${gift.big ? "mt-1 text-sm sm:text-base" : "text-lg sm:text-xl"} font-bold leading-tight`}>{gift.small}</span>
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
