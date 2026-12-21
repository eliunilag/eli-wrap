"use client";

import { motion, useTransform } from "motion/react";
import { useChapterProgress } from "./Chapter";

/**
 * Brand shapes from the ELI illustration library (Brand Assets/Assets + Illustrations),
 * moving with scroll (parallax + spin) and drifting gently. Decorative only.
 * Never invent new illustrations: additions need Design Team approval.
 */
const base = "/wrapped/branding";
export const shapes = {
  star1: `${base}/shapes/star-1.svg`,
  star4: `${base}/shapes/star-4.svg`,
  gear: `${base}/shapes/gear.svg`,
  ruler: `${base}/shapes/ruler.svg`,
  cylinder: `${base}/shapes/cylinder.svg`,
  goggles: `${base}/illustrations/goggles.svg`,
  gearIllustration: `${base}/illustrations/gear.svg`,
} as const;

export function Shape({
  src,
  className,
  size = 96,
  parallax = 120,
  spin = 0,
  drift = 12,
  duration = 8,
}: {
  src: string;
  className: string;
  size?: number;
  /** px moved across the chapter's scroll; negative moves the other way */
  parallax?: number;
  /** degrees rotated across the chapter's scroll */
  spin?: number;
  drift?: number;
  duration?: number;
}) {
  const progress = useChapterProgress();
  const y = useTransform(progress, [0, 1], [parallax, -parallax]);
  const rotate = useTransform(progress, [0, 1], [0, spin]);
  return (
    <motion.div aria-hidden className={`pointer-events-none absolute -z-10 select-none ${className}`} style={{ y, rotate }}>
      <motion.img
        src={src}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: "auto" }}
        animate={{ y: [0, -drift, 0] }}
        transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
