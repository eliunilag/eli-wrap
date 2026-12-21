"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { HiddenGear, useSurprise } from "@/lib/surprises";
import { initials } from "./NewSheriff";

const tilts = [-4, 2, -2];
const reasons = ["being that girl", "showing up & showing out", "main character energy"];

/**
 * WCW & Volunteer of the Month are back, as Most Wanted posters.
 * Tap a poster to stamp it "Found!".
 */
export function MostWanted({ spotlight }: { spotlight: Edition["moments"]["spotlight"] }) {
  const [found, setFound] = useState<boolean[]>(() => spotlight.names.map(() => false));
  const latest = useRef(found);
  const { burstAt, toast } = useSurprise();

  const stamp = (i: number, el: HTMLElement) => {
    if (latest.current[i]) return;
    latest.current = latest.current.map((f, j) => f || j === i);
    setFound(latest.current);
    burstAt(el, { kind: "stars", count: 30 });
    if (latest.current.every(Boolean)) toast("All rounded up! Our featured faces, everybody. 💖");
    else toast(`${spotlight.names[i]}: found! ⭐`);
  };

  return (
    <Chapter
      id="most-wanted"
      heading="Most wanted."
      before={<p className="rule eyebrow mb-3 text-eli-pink">WCW & Volunteer of the Month are back</p>}
      headingClassName="display [--display-size:clamp(2.6rem,7vw,5.2rem)]"
      innerClassName="items-center text-center"
    >
      <p className="mt-3 text-lg font-medium sm:text-xl">The faces we featured. Tap a poster when you spot her.</p>

      <ul className="relative mt-10 grid w-full max-w-4xl gap-8 sm:grid-cols-3">
        <HiddenGear id="wanted" className="-bottom-6 right-[2%]" />
        {spotlight.names.map((name, i) => (
          <li key={name}>
            <Poster name={name} reason={reasons[i % reasons.length]} tilt={tilts[i % tilts.length]} index={i} found={found[i]} onStamp={(el) => stamp(i, el)} />
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

function Poster({ name, reason, tilt, index, found, onStamp }: {
  name: string; reason: string; tilt: number; index: number; found: boolean; onStamp: (el: HTMLElement) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => ref.current && onStamp(ref.current)}
      aria-label={`Wanted poster: ${name}${found ? ", found" : ""}`}
      className="relative mx-auto block w-full max-w-[260px] cursor-pointer border-[3px] border-eli-charcoal bg-[#fff8ec] px-5 pb-5 pt-4 text-eli-charcoal shadow-[4px_4px_0_#242423]"
      style={{ rotate: tilt }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 200, damping: 16, delay: index * 0.12 }}
      whileHover={{ rotate: 0, y: -6 }}
      whileTap={{ scale: 0.96 }}
    >
      {/* pin */}
      <span aria-hidden className="absolute left-1/2 top-1.5 size-3 -translate-x-1/2 rounded-full border-2 border-eli-charcoal bg-eli-pink" />
      <p className="western mt-2 text-4xl tracking-wide">Wanted</p>
      <div className="mt-3 grid aspect-square w-full place-items-center border-[3px] border-eli-charcoal bg-eli-blush">
        <span className="western text-6xl text-eli-pink">{initials(name)}</span>
      </div>
      <p className="western mt-3 text-3xl">{name}</p>
      <p className="mt-1 text-sm">For: {reason}</p>
      <p className="mt-2 border-t-2 border-dashed border-eli-charcoal/40 pt-2 text-xs font-bold uppercase tracking-widest">Reward: our love, forever 💕</p>

      <AnimatePresence>
        {found && (
          <motion.span
            aria-hidden
            className="western absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 rounded-lg border-4 border-eli-pink px-3 py-1 text-3xl text-eli-pink"
            initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 0.92, rotate: -14 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
          >
            Found!
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
