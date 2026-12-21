"use client";

import { motion, type Variants } from "motion/react";

const line: Variants = {
  hidden: { y: "105%" },
  show: { y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * Oversized headline lines that slide up one after another. Sentence case only (brand rule).
 * The in-view trigger sits on the unclipped wrapper: the clipped inner lines have no
 * visible area before they animate, so they could never trigger themselves.
 */
export function BigStatement({
  lines,
  className = "display",
  stagger = 0.12,
}: {
  lines: string[];
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
    >
      {lines.map((text, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span className="block" variants={line}>
            {text}
          </motion.span>
        </span>
      ))}
    </motion.div>
  );
}
