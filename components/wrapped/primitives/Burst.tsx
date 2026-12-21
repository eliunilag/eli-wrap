"use client";

import { useMemo, useRef } from "react";
import { motion, useInView } from "motion/react";
import { useMotionPref } from "@/lib/motion-pref";

const pieces = [
  "/wrapped/branding/shapes/star-1.svg",
  "/wrapped/branding/shapes/star-4.svg",
  "/wrapped/branding/shapes/gear.svg",
];
const dots = ["#de3054", "#7340ea", "#f1f333", "#23a094", "#ff611e", "#90a8ed", "#ffffff"];

/** A one-off celebratory burst of brand stars, gears and dots when it scrolls into view. */
export function Burst({ count = 36 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const { reduced } = useMotionPref();
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 260 + Math.random() * 520;
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist * 0.7,
          r: (Math.random() - 0.5) * 720,
          size: 14 + Math.random() * 30,
          src: i % 3 === 0 ? pieces[i % pieces.length] : null,
          color: dots[i % dots.length],
          delay: Math.random() * 0.15,
        };
      }),
    [count],
  );

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute left-1/2 top-[35%] -z-10 size-0">
      {!reduced &&
        inView &&
        bits.map((b, i) => (
          <motion.span
            key={i}
            className="absolute block"
            style={{ width: b.size, height: b.size }}
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{ x: b.x, y: [0, b.y, b.y + 220], scale: [0, 1, 0.8], rotate: b.r, opacity: [1, 1, 0] }}
            transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1], delay: b.delay, times: [0, 0.55, 1] }}
          >
            {b.src ? (
              <img src={b.src} alt="" className="size-full" />
            ) : (
              <span className="block size-full rounded-full border-2 border-eli-charcoal" style={{ background: b.color }} />
            )}
          </motion.span>
        ))}
    </div>
  );
}
