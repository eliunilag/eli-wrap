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
    <Chapter id="siwes" heading={`Let's Talk SIWES.`} headingClassName="display [--display-size:min(11vw,15dvh)]">
      <p className="mt-2 text-xl font-medium sm:text-2xl">{siwes.month}. Ladies who&apos;ve interned at</p>
      <div className="mt-3 flex flex-wrap gap-3">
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
            className="eli-card cursor-grab touch-none bg-white px-5 py-2 text-2xl font-bold sm:text-4xl"
          >
            {c}
          </motion.span>
        ))}
      </div>

      <div className="mt-10 grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <div
          ref={grid}
          aria-hidden
          className="grid w-[min(88vw,380px)] grid-cols-10 gap-1.5"
          key={run}
        >
          {Array.from({ length: siwes.registrations }, (_, i) => (
            <motion.span
              key={i}
              className="aspect-square rounded-full border-2 border-eli-charcoal"
              initial={{ backgroundColor: "rgba(36,36,35,0.08)", scale: 1 }}
              animate={lit && i < siwes.attendance ? { backgroundColor: "#de3054", scale: [1, 1.35, 1] } : {}}
              transition={{ delay: 0.3 + i * 0.025, duration: 0.35 }}
            />
          ))}
        </div>
        <div>
          <p className="text-2xl font-bold sm:text-4xl">
            <span className="text-eli-purple">{siwes.registrations}+</span> registered.
          </p>
          <p className="text-2xl font-bold sm:text-4xl">
            <span className="text-eli-pink">{siwes.attendance}</span> pulled up. 🙌🏾
          </p>
          <button
            type="button"
            onClick={(e) => {
              setRun((r) => r + 1);
              burstAt(e.currentTarget, { count: 30 });
              toast("Roll call! 📋");
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-eli-charcoal px-4 py-2 font-bold hover:bg-eli-charcoal hover:text-white"
          >
            <RotateCcw className="size-4" aria-hidden /> Take the register again
          </button>
        </div>
      </div>
    </Chapter>
  );
}
