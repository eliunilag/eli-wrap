"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { HiddenGear, useSurprise } from "@/lib/surprises";

const FULL = 24;

/**
 * The town bank, ELI style: the Pad Bank. Make a deposit and a heart drops
 * into the vault.
 */
export function PadBank({ padBank }: { padBank: Edition["moments"]["padBank"] }) {
  const [hearts, setHearts] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const { burstAt, toast } = useSurprise();

  const give = () => {
    const n = hearts + 1;
    setHearts(n);
    burstAt(button.current, { kind: "hearts", count: 10 });
    if (n === FULL) toast("The vault is full of love! 💕");
    else if (n === 5) toast("Every girl deserves to feel safe. 💗");
    else if (n > FULL && n % 10 === 0) toast("Okay, you're officially the sweetest. 🥹");
  };

  return (
    <Chapter
      id="pad-bank"
      heading="The ELI Pad Bank."
      before={<p className="rule eyebrow mb-3 text-eli-yellow">And to wrap it up</p>}
      headingClassName="display text-white [--display-size:clamp(2.4rem,6.4vw,4.8rem)]"
      innerClassName="items-center text-center"
    >
      <p className="mt-3 max-w-xl text-lg font-medium sm:text-xl">
        With {padBank.partner}, so every girl feels safe when she needs an extra pad. 💕
      </p>

      <div className="relative mt-10 flex flex-col items-center gap-6 sm:flex-row sm:gap-12">
        <HiddenGear id="bank" className="-left-10 top-0" />
        {/* The bank: a little Western storefront with a vault of hearts */}
        <div className="relative w-56 sm:w-64" aria-hidden>
          <div className="plank mx-auto w-[86%] bg-white py-1.5 text-eli-charcoal">
            <p className="western text-2xl">Bank</p>
          </div>
          <div className="relative mt-2 h-60 overflow-hidden rounded-t-[1.5rem] border-[3px] border-eli-charcoal bg-[#fff8ec] shadow-[4px_4px_0_#242423]">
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
            {hearts === 0 && <p className="absolute inset-x-0 top-1/3 text-sm font-bold text-eli-charcoal/40">The vault is empty… for now</p>}
          </div>
        </div>

        <div>
          <motion.button
            ref={button}
            type="button"
            onClick={give}
            whileTap={{ scale: 0.88 }}
            whileHover={{ y: -3 }}
            className="plank inline-flex items-center gap-3 bg-eli-yellow px-7 py-4 text-xl font-bold text-eli-charcoal"
          >
            <Heart className="size-6 fill-eli-pink" aria-hidden /> Make a deposit
          </motion.button>
          <p className="mt-3 text-sm font-medium text-white/80" aria-live="polite">
            {hearts === 0 ? "Tap to put some love in the vault." : `${hearts} ${hearts === 1 ? "heart" : "hearts"} deposited`}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
