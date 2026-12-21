"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "motion/react";
import { useMotionPref } from "@/lib/motion-pref";
import type { Stat } from "@/content/schema";
import { formatStat, isPlaceholder } from "@/content/helpers";
import { PlaceholderBadge } from "./PlaceholderBadge";

/**
 * Animated number that counts up when it scrolls into view.
 * The moving digits are aria-hidden; screen readers get the final value once.
 * A missing value shows "XX" plus a PLACEHOLDER badge. Nothing is ever invented.
 */
export function CountUp({ stat, className = "display" }: { stat: Stat; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const { reduced } = useMotionPref();
  const target = stat.value ?? 0;
  const [shown, setShown] = useState(stat.value === null ? null : 0);

  useEffect(() => {
    if (stat.value === null || !inView) return;
    if (reduced) return setShown(target);
    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduced, target, stat.value]);

  const display = shown === null ? "XX" : formatStat({ ...stat, value: shown });

  return (
    <span className="relative inline-block">
      <span ref={ref} aria-hidden className={`${className} tabular-nums`}>
        {display}
      </span>
      <span className="sr-only">
        {stat.value === null ? "Figure to be confirmed" : formatStat(stat)} {stat.label}
      </span>
      {isPlaceholder(stat) && <PlaceholderBadge className="absolute -right-2 -top-3" />}
    </span>
  );
}
