"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Gift, PartyPopper } from "lucide-react";
import { useSurprise } from "@/lib/surprises";
import { track } from "@/lib/analytics";
import type { Edition } from "@/content/schema";
import { brand } from "@/content/brand";
import { Chapter } from "../primitives/Chapter";
import { BigStatement } from "../primitives/BigStatement";
import { Reveal } from "../primitives/Reveal";
import { Shape, shapes } from "../primitives/Shapes";
import { Burst } from "../primitives/Burst";
import { goToChapter } from "@/lib/navigation";

const popLines = [
  "Pop! Happy 2026, ELI!",
  "Another one! 🎉",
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
      whileHover={{ rotate: -8, scale: 1.05 }}
      whileTap={{ scale: 0.9, rotate: 12 }}
      onClick={() => {
        burstAt(ref.current, { count: 120 + n * 20, power: 1.3 });
        toast(popLines[Math.min(n, popLines.length - 1)]);
        setN(n + 1);
        track("surprise", { what: "popper" });
      }}
      className="eli-card mt-12 inline-flex w-fit items-center gap-3 bg-eli-yellow px-6 py-4 text-xl font-bold text-eli-charcoal"
    >
      <PartyPopper className="size-7" aria-hidden /> Pop the confetti
    </motion.button>
  );
}

export function Finale({ edition }: { edition: Edition }) {
  const f = edition.finale;
  return (
    <Chapter id="finale" heading={f.kicker} headingClassName="text-2xl font-bold sm:text-3xl">
      <BigStatement lines={f.lines} className="display mt-6 [--display-size:13vw]" stagger={0.25} />
      <Reveal className="mt-16 max-w-3xl">
        <p className="headline">{f.turn}</p>
        <p className="mt-4 text-xl">{f.closing}</p>
      </Reveal>
      <Reveal className="mt-14 flex items-center gap-5">
        {/* Stamp alone is allowed; never the logotype alone. Official file, ≥ 70px. */}
        <img src={brand.logo.stampPink} alt="ELI" width={96} height={93} className="w-[96px]" />
        <div>
          <p className="display text-eli-yellow" style={{ ["--display-size" as string]: "6vw" }}>{f.signoff}</p>
          <p className="mt-1 font-medium">{brand.handle} · {brand.university}</p>
        </div>
      </Reveal>

      <Popper />

      <button
        type="button"
        onClick={() => {
          goToChapter("opening", true);
          dispatchEvent(new Event("eli-wrapped:rewrap"));
        }}
        className="mt-10 inline-flex w-fit items-center gap-2 font-bold underline decoration-2 underline-offset-4"
      >
        <Gift className="size-4" aria-hidden /> Wrap it up again
      </button>

      <Burst />
      <Shape src={shapes.star4} className="right-[8%] top-[14%]" size={120} parallax={200} spin={180} />
      <Shape src={shapes.cylinder} className="bottom-[22%] right-[6%] hidden lg:block" size={120} parallax={-160} spin={-60} />
    </Chapter>
  );
}
