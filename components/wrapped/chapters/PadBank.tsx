"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { useSurprise } from "@/lib/surprises";

const FULL = 24;

/**
 * The ELI Pad Bank. A jar you fill with love: every tap drops a heart in.
 */
export function PadBank({ padBank }: { padBank: Edition["moments"]["padBank"] }) {
  const [hearts, setHearts] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const { burstAt, toast } = useSurprise();

  const give = () => {
    const n = hearts + 1;
    setHearts(n);
    burstAt(button.current, { kind: "hearts", count: 10 });
    if (n === FULL) toast("The bank is full of love! 💕");
    else if (n === 5) toast("Every girl deserves to feel safe. 💗");
    else if (n > FULL && n % 10 === 0) toast("Okay, you're officially the sweetest. 🥹");
  };

  return (
    <Chapter id="pad-bank" heading="And to wrap it up: the ELI Pad Bank." headingClassName="headline max-w-3xl">
      <p className="mt-3 max-w-xl text-xl font-medium">
        With {padBank.partner}, so every girl feels safe when she needs an extra pad. 💕
      </p>

      <div className="mt-8 flex flex-wrap items-end gap-8">
        {/* The jar */}
        <div className="relative h-64 w-48 sm:h-72 sm:w-56" aria-hidden>
          <div className="absolute inset-x-[12%] top-0 h-6 rounded-md border-[3px] border-eli-charcoal bg-eli-pink" />
          <div className="absolute inset-x-0 bottom-0 top-5 overflow-hidden rounded-[2rem] rounded-t-xl border-[3px] border-eli-charcoal bg-eli-pink/5">
            <div className="absolute inset-x-3 bottom-3 flex flex-wrap-reverse content-start justify-center gap-1">
              <AnimatePresence>
                {Array.from({ length: Math.min(hearts, FULL) }, (_, i) => (
                  <motion.span
                    key={i}
                    initial={{ y: -260, rotate: -30, opacity: 0 }}
                    animate={{ y: 0, rotate: (i * 37) % 40 - 20, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16 }}
                  >
                    <Heart className="size-7 fill-eli-pink text-eli-charcoal sm:size-8" strokeWidth={2.5} />
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>
          <span className="absolute left-1/2 top-1/3 -translate-x-1/2 -rotate-6 rounded-md border-2 border-eli-charcoal bg-white px-2 py-0.5 text-sm font-bold">
            PAD BANK
          </span>
        </div>

        <div>
          <motion.button
            ref={button}
            type="button"
            onClick={give}
            whileTap={{ scale: 0.85 }}
            whileHover={{ scale: 1.05, rotate: -3 }}
            className="eli-card inline-flex items-center gap-3 bg-eli-pink px-6 py-4 text-xl font-bold text-white"
          >
            <Heart className="size-6 fill-white" aria-hidden /> Add some love
          </motion.button>
          <p className="mt-3 text-sm font-medium opacity-70" aria-live="polite">
            {hearts === 0 ? "Tap to fill the jar." : `${hearts} ${hearts === 1 ? "heart" : "hearts"} in the bank`}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
