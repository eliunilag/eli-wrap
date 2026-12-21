"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { HiddenGear, useSurprise } from "@/lib/surprises";
import { initials } from "./NewSheriff";

const tilts = [-4, 2, -2];
const cards = [
  { bg: "bg-eli-pink", fg: "text-white", disc: "bg-eli-yellow text-eli-charcoal" },
  { bg: "bg-eli-purple", fg: "text-white", disc: "bg-white text-eli-purple" },
  { bg: "bg-eli-yellow", fg: "text-eli-charcoal", disc: "bg-eli-pink text-white" },
];

/**
 * WCW & Volunteer of the Month are back: one bold card per featured face.
 * Tap a card to give her a heart.
 */
export function MostWanted({ spotlight }: { spotlight: Edition["moments"]["spotlight"] }) {
  const [found, setFound] = useState<boolean[]>(() => spotlight.names.map(() => false));
  const latest = useRef(found);
  const { burstAt, toast } = useSurprise();

  const stamp = (i: number, el: HTMLElement) => {
    if (latest.current[i]) return;
    latest.current = latest.current.map((f, j) => f || j === i);
    setFound(latest.current);
    burstAt(el, { kind: "hearts", count: 30 });
    if (latest.current.every(Boolean)) toast("Our featured faces, everybody! 💖");
    else toast(`Love for ${spotlight.names[i]}! 💕`);
  };

  return (
    <Chapter
      id="most-wanted"
      heading="WCW & Volunteer of the Month are back."
      before={<p className="eyebrow mb-4 text-eli-purple">Our featured faces</p>}
      headingClassName="display max-w-5xl [--display-size:clamp(2.4rem,6.4vw,5.6rem)]"
      innerClassName="items-center text-center"
    >
      <p className="mt-3 text-lg font-medium sm:text-xl">Tap a card to send some love.</p>

      <ul className="relative mt-10 grid w-full max-w-4xl gap-8 sm:grid-cols-3">
        <HiddenGear id="wanted" className="-bottom-6 right-[2%]" />
        {spotlight.names.map((name, i) => (
          <li key={name}>
            <Poster name={name} look={cards[i % cards.length]} tilt={tilts[i % tilts.length]} index={i} found={found[i]} onStamp={(el) => stamp(i, el)} />
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

function Poster({ name, look, tilt, index, found, onStamp }: {
  name: string; look: (typeof cards)[number]; tilt: number; index: number; found: boolean; onStamp: (el: HTMLElement) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => ref.current && onStamp(ref.current)}
      aria-label={`${name}${found ? ", loved" : ""}`}
      className={`relative mx-auto flex aspect-[3/4] w-full max-w-[260px] cursor-pointer flex-col items-center justify-center rounded-[2rem] p-6 ${look.bg} ${look.fg}`}
      style={{ rotate: tilt }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 200, damping: 16, delay: index * 0.12 }}
      whileHover={{ rotate: 0, y: -6 }}
      whileTap={{ scale: 0.96 }}
    >
      <span className={`grid aspect-square w-[62%] place-items-center rounded-full text-6xl font-bold tracking-tighter ${look.disc}`}>
        {initials(name)}
      </span>
      <span className="display mt-5 [--display-size:3rem]">{name}</span>

      <AnimatePresence>
        {found && (
          <motion.span
            aria-hidden
            className="absolute -right-3 -top-3 grid size-16 place-items-center rounded-full bg-white text-3xl shadow-lg"
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 12 }}
            transition={{ type: "spring", stiffness: 500, damping: 16 }}
          >
            💖
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
