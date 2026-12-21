"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import type { Edition } from "@/content/schema";
import { brand } from "@/content/brand";
import { Chapter } from "../primitives/Chapter";
import { goToChapter } from "@/lib/navigation";
import { useMotionPref } from "@/lib/motion-pref";
import { HiddenGear } from "@/lib/surprises";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Wrapped-style title for the new exec's first 100 days (October to December):
 * a glowing brand blob, and a day counter that ticks up to 100 after the intro.
 */
export function Opening({ edition }: { edition: Edition }) {
  const { reduced } = useMotionPref();
  return (
    <Chapter
      id="opening"
      level={1}
      headingClassName="display text-white [--display-size:clamp(3.4rem,13vw,11rem)]"
      innerClassName="items-center text-center"
      heading={
        <motion.span className="block" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.2 }}>
          <span className="block [font-size:0.42em] tracking-[-0.03em]">ELI Wrapped</span>
          <span aria-hidden className="mt-1 block text-eli-yellow">
            <DayCount /> days.
          </span>
          <span className="sr-only"> 100 Days, October to December {edition.year}</span>
        </motion.span>
      }
      before={
        <motion.p className="eyebrow mb-5 text-eli-yellow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          {brand.name} presents
        </motion.p>
      }
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 grid place-items-center">
        <div className="blob size-[min(90vw,620px)] opacity-60 blur-2xl" />
      </div>
      <HiddenGear id="opening" className="right-[9%] top-[24%]" />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mt-6 text-white">
        <p className="text-xl font-bold sm:text-3xl">October to December {edition.year}.</p>
        <p className="mt-1 text-lg text-white/80 sm:text-xl">A new Chair, her pink tablers, and everything that happened.</p>
      </motion.div>

      <motion.button
        type="button"
        onClick={() => goToChapter("new-sheriff", reduced)}
        className="mt-10 inline-flex items-center gap-3 rounded-full bg-eli-yellow px-8 py-4 text-lg font-bold text-eli-charcoal"
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.95 }}
      >
        Let&apos;s go <ArrowDown className="size-5" aria-hidden />
      </motion.button>
    </Chapter>
  );
}

/** 0 → 100, once the intro has been dismissed. Server-renders "100". */
function DayCount() {
  const { reduced } = useMotionPref();
  const [n, setN] = useState(100);
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let start = 0;
    const run = () => {
      // wait until the doors have opened
      if (document.documentElement.dataset.unwrap === "wrapped") { raf = requestAnimationFrame(run); return; }
      const step = (t: number) => {
        start ||= t;
        const p = Math.min(1, (t - start) / 1600);
        setN(Math.round(100 * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    setN(0);
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  return <span className="inline-block min-w-[2.2ch] tabular-nums" aria-hidden>{n}</span>;
}
