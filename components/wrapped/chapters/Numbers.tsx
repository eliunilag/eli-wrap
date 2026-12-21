"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { Stat } from "@/content/schema";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { CountUp } from "../primitives/CountUp";
import { PlaceholderBadge } from "../primitives/PlaceholderBadge";
import { formatStat, isPlaceholder } from "@/content/helpers";
import { useMotionPref } from "@/lib/motion-pref";
import { useSurprise } from "@/lib/surprises";

/**
 * We grew. One platform per screen: the old count is crossed out and the new
 * one counts up with the visitor's scroll. Tap the number for confetti.
 */
export function Numbers({ stats }: { year: number; stats: Stat[] }) {
  const { reduced } = useMotionPref();
  const heading = "We grew. Like, a lot.";

  if (reduced) {
    return (
      <Chapter id="numbers" heading={heading} innerClassName="items-center text-center">
        <ul className="mt-10 grid w-full max-w-4xl gap-8 sm:grid-cols-3">
          {stats.map((s) => (
            <li key={s.id} className="rounded-3xl bg-white/10 px-5 py-6">
              <p className="eyebrow">{s.label}</p>
              <CountUp stat={s} className="display [--display-size:3.2rem]" />
              {s.context && <p className="mt-2 text-sm">{s.context}</p>}
            </li>
          ))}
        </ul>
      </Chapter>
    );
  }

  return (
    <Chapter
      id="numbers"
      pin={stats.length + 0.6}
      heading={heading}
      headingClassName="display [--display-size:clamp(2.1rem,5vw,3.8rem)]"
      innerClassName="items-center text-center"
    >
      {/* Screen readers get every figure at once */}
      <ul className="sr-only">
        {stats.map((s) => (
          <li key={s.id}>
            {s.lead} {s.from !== undefined ? `from ${s.from} to ` : ""}{s.value === null ? "figure to be confirmed" : formatStat(s)} {s.label}. {s.context}
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative mt-2 h-[min(62dvh,560px)] w-full max-w-3xl">
        {stats.map((s, i) => (
          <Moment key={s.id} stat={s} index={i} count={stats.length} />
        ))}
      </div>
      <Dots count={stats.length} />
    </Chapter>
  );
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Moment({ stat, index, count }: { stat: Stat; index: number; count: number }) {
  const p = useChapterProgress();
  const { burst, toast } = useSurprise();
  const span = 1 / count;
  const s = index * span;
  const e = s + span;
  const first = index === 0;
  const last = index === count - 1;
  const c = clamp01;

  // Out [e-0.07, e-0.01], in [s+0.01, s+0.07]: one moment fully leaves before the next arrives.
  const y = useTransform(p, [c(s + 0.01), c(s + 0.07), c(e - 0.07), c(e - 0.01)], [first ? "0%" : "40%", "0%", "0%", last ? "0%" : "-40%"]);
  const opacity = useTransform(p, [c(s + 0.01), c(s + 0.07), c(e - 0.07), c(e - 0.01)], [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  // Only the visible moment takes clicks (they're stacked on top of each other).
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  const grow = useTransform(p, [c(s), c(s + span * 0.6)], [0, 1]);
  const scale = useTransform(grow, [0, 1], [stat.from !== undefined ? 0.85 : 0.55, 1]);
  const text = useTransform(grow, (g) => {
    if (stat.value === null) return "XX";
    const start = stat.from ?? 0;
    return formatStat({ ...stat, value: Math.round(start + (stat.value - start) * g) });
  });

  const pct = stat.from && stat.value !== null ? Math.round(((stat.value - stat.from) / stat.from) * 100) : 0;
  const stampOpacity = useTransform(grow, [0.75, 1], [0, 1]);
  const stampScale = useTransform(grow, [0.75, 1], [2.2, 1]);
  const strike = useTransform(grow, [0, 0.35], [0, 1]);

  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center" style={{ y, opacity, pointerEvents }}>
      <p className="eyebrow text-eli-yellow">{stat.label}</p>
      {stat.lead && <p className="mt-2 text-lg font-medium sm:text-2xl">{stat.lead}</p>}
      {stat.from !== undefined && (
        <p className="relative mt-3 w-fit text-3xl font-bold text-white/60 tabular-nums sm:text-4xl">
          {stat.from.toLocaleString("en-NG")}
          <motion.svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute -inset-x-2 top-1/2 h-4 -translate-y-1/2" style={{ opacity: strike }}>
            <motion.path d="M2 14 C30 4, 60 16, 98 6" fill="none" stroke="#f1f333" strokeWidth="6" strokeLinecap="round" style={{ pathLength: strike }} />
          </motion.svg>
        </p>
      )}
      <div className="relative">
        <motion.p
          onClick={(e) => {
            burst({ x: e.clientX, y: e.clientY, count: 70 });
            toast(stat.from !== undefined && stat.value !== null ? `Ding! 💬 ${stat.value - stat.from} new faces.` : "Round of applause! 👏");
          }}
          whileTap={{ scale: 0.94 }}
          className="display cursor-pointer tabular-nums text-eli-yellow"
          style={{ scale, ["--display-size" as string]: "clamp(5rem, min(26vw, 26dvh), 15rem)" }}
        >
          {text}
        </motion.p>
        {pct >= 20 && (
          <motion.span
            className="absolute -right-4 -top-2 rotate-12 rounded-full bg-eli-pink px-4 py-2 text-xl font-bold text-white sm:-right-12 sm:text-3xl"
            style={{ opacity: stampOpacity, scale: stampScale }}
          >
            +{pct}%
          </motion.span>
        )}
      </div>
      {isPlaceholder(stat) && <PlaceholderBadge className="mt-1" />}
      {stat.context && <p className="mt-2 max-w-md text-lg font-medium sm:text-2xl">{stat.context}</p>}
    </motion.div>
  );
}

function Dots({ count }: { count: number }) {
  const p = useChapterProgress();
  return (
    <div aria-hidden className="absolute bottom-24 left-1/2 flex -translate-x-1/2 gap-2">
      {Array.from({ length: count }, (_, i) => <Dot key={i} i={i} count={count} p={p} />)}
    </div>
  );
}
function Dot({ i, count, p }: { i: number; count: number; p: MotionValue<number> }) {
  const s = i / count, e = (i + 1) / count;
  const range = [s, Math.min(1, s + 0.02), Math.max(s + 0.02, e - 0.02), e];
  const width = useTransform(p, range, [10, 34, 34, 10]);
  const opacity = useTransform(p, range, [0.4, 1, 1, 0.4]);
  return <motion.span className="h-2.5 rounded-full bg-white" style={{ width, opacity }} />;
}
