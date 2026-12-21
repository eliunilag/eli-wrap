"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { PartyPopper, RotateCcw } from "lucide-react";
import { useSurprise } from "@/lib/surprises";
import { track } from "@/lib/analytics";
import type { Edition } from "@/content/schema";
import { brand } from "@/content/brand";
import { Chapter } from "../primitives/Chapter";
import { BigStatement } from "../primitives/BigStatement";
import { Reveal } from "../primitives/Reveal";
import { Burst } from "../primitives/Burst";
import { goToChapter } from "@/lib/navigation";

const popLines = [
  "Pop! Here's to 2027! 🎉",
  "Another one! 🎊",
  "You really like confetti, huh?",
  "Okay, one more…",
  "The cleaners will not be happy.",
  "Fine. Infinite confetti. You earned it.",
];

/** A party popper you can pull as many times as you like. */
function Popper() {
  const { burstAt, toast } = useSurprise();
  const ref = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  return (
    <motion.button
      ref={ref}
      type="button"
      whileHover={{ rotate: -4, scale: 1.04 }}
      whileTap={{ scale: 0.9, rotate: 8 }}
      onClick={() => {
        burstAt(ref.current, { count: 120 + n * 20, power: 1.3 });
        toast(popLines[Math.min(n, popLines.length - 1)]);
        setN(n + 1);
        track("surprise", { what: "popper" });
      }}
      className="mt-10 inline-flex items-center gap-3 rounded-full bg-eli-yellow px-7 py-4 text-xl font-bold text-eli-charcoal"
    >
      <PartyPopper className="size-6" aria-hidden /> Pop the confetti
    </motion.button>
  );
}

/** Day 100: the wrap-up, a confetti popper, and see you in 2027. */
export function Finale({ edition }: { edition: Edition }) {
  const f = edition.finale;
  return (
    <Chapter
      id="finale"
      heading={f.kicker}
      headingClassName="text-xl font-medium text-white/85 sm:text-2xl"
      innerClassName="items-center text-center text-white"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 grid place-items-center">
        <div className="blob size-[min(90vw,640px)] opacity-50 blur-2xl" />
      </div>
      <BigStatement lines={f.lines} className="display mt-6 [--display-size:clamp(3rem,10vw,8.5rem)]" stagger={0.25} />
      <Reveal className="mt-12 max-w-2xl">
        <p className="eyebrow text-eli-yellow">Next up</p>
        <p className="headline mt-4">{f.turn}</p>
        <p className="display mt-6 text-eli-yellow [--display-size:clamp(2.4rem,6vw,4.6rem)]">{f.closing}</p>
      </Reveal>

      <Popper />

      <Reveal className="mt-14 flex flex-col items-center gap-3">
        {/* Stamp alone is allowed; never the logotype alone. Official file, ≥ 70px. */}
        <img src={brand.logo.stampPink} alt="ELI" width={88} height={85} className="w-[88px]" />
        <p className="text-2xl font-bold tracking-tight">{f.signoff}</p>
        <p className="text-sm font-medium text-white/75">{brand.handle} · {brand.university}</p>
      </Reveal>

      <button
        type="button"
        onClick={() => {
          goToChapter("opening", true);
          dispatchEvent(new Event("eli-wrapped:rewrap"));
        }}
        className="mt-10 inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4"
      >
        <RotateCcw className="size-4" aria-hidden /> Watch it again
      </button>

      <Burst />
    </Chapter>
  );
}
