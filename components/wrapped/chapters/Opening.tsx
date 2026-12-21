"use client";

import { motion, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import type { Edition } from "@/content/schema";
import { brand } from "@/content/brand";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { goToChapter } from "@/lib/navigation";
import { useMotionPref } from "@/lib/motion-pref";
import { HiddenGear } from "@/lib/surprises";
import { NightSky } from "../SaloonDoors";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Inside the saloon: a Western movie poster for the year.
 * "The Engineering Ladies Initiative presents… ELI Wrapped 2026,
 * starring the new sheriff and her pink tablers."
 */
export function Opening({ edition }: { edition: Edition }) {
  const { reduced } = useMotionPref();
  return (
    <Chapter
      id="opening"
      level={1}
      headingClassName="display text-white"
      innerClassName="items-center text-center"
      heading={
        <motion.span className="block" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.2 }}>
          ELI Wrapped
          <span className="mt-2 flex items-center justify-center gap-4 text-eli-yellow [font-size:0.62em]">
            <Star /> {edition.year} <Star />
          </span>
        </motion.span>
      }
      before={
        <motion.p className="eyebrow mb-5 text-eli-yellow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          {brand.name} presents
        </motion.p>
      }
    >
      <NightSky className="-z-20" />
      <Hills />
      <HiddenGear id="opening" className="right-[9%] top-[24%]" />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mt-6 text-white">
        <p className="rule eyebrow text-white/80">Now showing</p>
        <p className="mt-4 text-xl font-medium sm:text-2xl">
          Starring <span className="font-bold text-eli-yellow">the new sheriff</span> &amp; her <span className="font-bold text-[#ff9db3]">pink tablers</span>
        </p>
        <p className="mt-1 text-white/75">The first three months of a new era · {brand.university}</p>
      </motion.div>

      <motion.button
        type="button"
        onClick={() => goToChapter("new-sheriff", reduced)}
        className="plank mt-10 inline-flex items-center gap-3 bg-eli-yellow px-8 py-3 text-lg font-bold text-eli-charcoal"
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.95 }}
      >
        Ride on in <ArrowDown className="size-5" aria-hidden />
      </motion.button>
    </Chapter>
  );
}

function Star() {
  return (
    <svg viewBox="0 0 40 40" className="size-[0.7em]" aria-hidden>
      <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="currentColor" />
    </svg>
  );
}

/** Layered desert hills that drift apart as you scroll. */
function Hills() {
  const p = useChapterProgress();
  const back = useTransform(p, [0, 1], ["0%", "-12%"]);
  const front = useTransform(p, [0, 1], ["0%", "-30%"]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34dvh]">
      <motion.svg style={{ y: back }} viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 160 C200 80 360 200 560 120 C760 40 940 170 1140 100 C1290 50 1380 110 1440 90 L1440 300 L0 300 Z" fill="#7340ea" opacity="0.75" />
      </motion.svg>
      <motion.svg style={{ y: front }} viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 220 C240 150 420 260 700 190 C960 130 1160 250 1440 180 L1440 300 L0 300 Z" fill="#de3054" />
        {/* a little cactus */}
        <path d="M1130 215 v-60 a14 14 0 0 1 28 0 v60 M1130 185 h-18 v-22 M1158 175 h18 v-20" fill="none" stroke="#242423" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
    </div>
  );
}
