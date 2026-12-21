"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { useMotionPref } from "@/lib/motion-pref";

/**
 * A tilted band of words that scrolls sideways forever and speeds up (and leans)
 * with the visitor's scroll speed. Decorative, so hidden from assistive tech.
 */
export function Marquee({
  words,
  className = "bg-eli-charcoal text-eli-yellow",
  tilt = -2,
  baseVelocity = -2,
}: {
  words: string[];
  className?: string;
  tilt?: number;
  baseVelocity?: number;
}) {
  const { reduced } = useMotionPref();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-5, 0, 5], { clamp: false });
  const skew = useTransform(velocity, [-3000, 3000], [8, -8]);
  const direction = useRef(1);
  const xPercent = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    x.set(x.get() + baseVelocity * direction.current * (delta / 1000) * (1 + Math.abs(b)));
  });

  // Each half must be wider than the screen for a seamless loop.
  const list = words.length < 8 ? [...words, ...words] : words;
  const run = list.map((w, i) => (
    <span key={i} className="flex items-center gap-6 pr-6">
      <span>{w}</span>
      <img src="/wrapped/branding/shapes/star-1.svg" alt="" className="size-7 sm:size-9" />
    </span>
  ));

  return (
    <div aria-hidden className={`relative z-20 -my-6 overflow-hidden py-4 sm:py-5 ${className}`} style={{ rotate: `${tilt}deg` }}>
      <motion.div
        className="flex w-max whitespace-nowrap text-3xl font-bold sm:text-5xl"
        style={{ x: xPercent, skewX: reduced ? 0 : skew }}
      >
        <div className="flex">{run}</div>
        <div className="flex">{run}</div>
      </motion.div>
    </div>
  );
}
