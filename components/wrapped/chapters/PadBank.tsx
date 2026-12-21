"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { HiddenGear, useSurprise } from "@/lib/surprises";

const FULL = 24;

/**
 * The ELI Pad Bank. Tap "Add some love" and a heart drops into the jar.
 */
export function PadBank({ padBank }: { padBank: Edition["moments"]["padBank"] }) {
  const [hearts, setHearts] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const { burstAt, toast } = useSurprise();

  const give = () => {
    const n = hearts + 1;
    setHearts(n);
    burstAt(button.current, { kind: "hearts", count: 10 });
    if (n === FULL) toast("The jar is full of love! 💕");
    else if (n === 5) toast("Every girl deserves to feel safe. 💗");
    else if (n > FULL && n % 10 === 0) toast("Okay, you're officially the sweetest. 🥹");
  };

  return (
    <Chapter
      id="pad-bank"
      heading="The ELI Pad Bank."
      before={<p className="eyebrow mb-4 text-eli-yellow">And to wrap it up</p>}
      headingClassName="display text-white [--display-size:clamp(2.8rem,8vw,7rem)]"
      innerClassName="items-center text-center"
    >
      <p className="mt-3 max-w-xl text-lg font-medium sm:text-xl">
        With {padBank.partner}, so every girl feels safe when she needs an extra pad. 💕
      </p>

      <div className="relative mt-10 flex flex-col items-center gap-6 sm:flex-row sm:gap-12">
        <HiddenGear id="bank" className="-left-10 top-0" />
        {/* A jar of hearts */}
        <div className="relative w-52 sm:w-60" aria-hidden>
          <div className="mx-auto h-5 w-[70%] rounded-t-xl bg-eli-yellow" />
          <div className="relative h-64 overflow-hidden rounded-[2.5rem] bg-white/95">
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
            {hearts === 0 && <p className="absolute inset-x-0 top-1/3 text-sm font-bold text-eli-charcoal/40">Empty… for now</p>}
          </div>
        </div>

        <div>
          <motion.button
            ref={button}
            type="button"
            onClick={give}
            whileTap={{ scale: 0.88 }}
            whileHover={{ y: -3 }}
            className="inline-flex items-center gap-3 rounded-full bg-eli-yellow px-7 py-4 text-xl font-bold text-eli-charcoal"
          >
            <Heart className="size-6 fill-eli-pink" aria-hidden /> Add some love
          </motion.button>
          <p className="mt-3 text-sm font-medium text-white/80" aria-live="polite">
            {hearts === 0 ? "Tap to fill the jar." : `${hearts} ${hearts === 1 ? "heart" : "hearts"} of love`}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
