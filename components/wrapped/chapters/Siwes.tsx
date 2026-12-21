"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { RotateCcw } from "lucide-react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { useSurprise } from "@/lib/surprises";

/**
 * Let's Talk SIWES: 100 seats for the people who registered. When the chapter
 * comes into view, 65 of them light up, one by one: the people who showed up.
 */
export function Siwes({ siwes }: { siwes: Edition["moments"]["siwes"] }) {
  const grid = useRef<HTMLDivElement>(null);
  const inView = useInView(grid, { once: true, amount: 0.5 });
  const [run, setRun] = useState(0);
  const { burstAt, toast } = useSurprise();
  const lit = inView || run > 0;

  return (
    <Chapter
      id="siwes"
      heading={`Let's Talk SIWES.`}
      before={<p className="eyebrow mb-4 text-eli-yellow">{siwes.month}</p>}
      headingClassName="display text-white [--display-size:clamp(3rem,9vw,7.5rem)]"
      innerClassName="items-center text-center"
    >
      <p className="mt-3 text-lg font-medium sm:text-xl">Hosted by ladies who&apos;ve interned at</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {siwes.companies.map((c, i) => (
          <motion.span
            key={c}
            drag
            dragSnapToOrigin
            whileDrag={{ scale: 1.15, rotate: 0 }}
            initial={{ scale: 0, rotate: -20 }}
            whileInView={{ scale: 1, rotate: [-4, 3, -2][i % 3] }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.2 + i * 0.15 }}
            className="cursor-grab touch-none rounded-full bg-white px-7 py-2 text-2xl font-bold tracking-tight text-eli-charcoal sm:text-3xl"
          >
            {c}
          </motion.span>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-center gap-6 lg:flex-row lg:gap-12">
        <div
          ref={grid}
          aria-hidden
          className="grid w-[min(80vw,300px)] grid-cols-10 gap-1"
          key={run}
        >
          {Array.from({ length: siwes.registrations }, (_, i) => (
            <motion.span
              key={i}
              className="aspect-square rounded-full border-2 border-eli-charcoal"
              initial={{ backgroundColor: "rgba(255,255,255,0.25)", scale: 1 }}
              animate={lit && i < siwes.attendance ? { backgroundColor: "#f1f333", scale: [1, 1.35, 1] } : {}}
              transition={{ delay: 0.3 + i * 0.025, duration: 0.35 }}
            />
          ))}
        </div>
        <div className="lg:text-left">
          <p className="headline">
            {siwes.registrations}+ signed up.
          </p>
          <p className="headline text-eli-yellow">
            {siwes.attendance} pulled up. 🙌🏾
          </p>
          <button
            type="button"
            onClick={(e) => {
              setRun((r) => r + 1);
              burstAt(e.currentTarget, { count: 30 });
              toast("Roll call! 📋");
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-white px-4 py-2 font-bold hover:bg-white hover:text-eli-charcoal"
          >
            <RotateCcw className="size-4" aria-hidden /> Roll call again
          </button>
        </div>
      </div>
    </Chapter>
  );
}
