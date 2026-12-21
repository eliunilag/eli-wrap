"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { Stat } from "@/content/schema";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { CountUp } from "../primitives/CountUp";
import { PlaceholderBadge } from "../primitives/PlaceholderBadge";
import { formatStat, isPlaceholder } from "@/content/helpers";
import { useMotionPref } from "@/lib/motion-pref";
import { shapes } from "../primitives/Shapes";
import { useSurprise } from "@/lib/surprises";

/**
 * Wrapped-style reveal: one figure at a time fills the screen while pinned.
 * The number counts up *with the visitor's scroll*, then slides away for the next.
 * Growth figures (with `from`) count from the old value and show a before/after bar.
 */
export function Numbers({ year, stats }: { year: number; stats: Stat[] }) {
  const { reduced } = useMotionPref();
  const heading = "We grew. Like, a lot.";

  if (reduced) {
    return (
      <Chapter id="numbers" heading={heading}>
        <ul className="mt-12 grid gap-12 sm:grid-cols-2">
          {stats.map((s) => (
            <li key={s.id}>
              {s.lead && <p className="text-lg">{s.lead}</p>}
              <CountUp stat={s} />
              <p className="mt-2 text-2xl font-bold">{s.label}</p>
              {s.context && <p className="opacity-80">{s.context}</p>}
            </li>
          ))}
        </ul>
      </Chapter>
    );
  }

  return (
    <Chapter id="numbers" pin={stats.length + 0.6} heading={heading} headingClassName="text-2xl font-bold sm:text-3xl">
      {/* Screen readers get every figure at once */}
      <ul className="sr-only">
        {stats.map((s) => (
          <li key={s.id}>
            {s.lead} {s.value === null ? "figure to be confirmed" : formatStat(s)} {s.label}. {s.context}
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative mt-6 h-[58dvh]">
        {stats.map((s, i) => (
          <Moment key={s.id} stat={s} index={i} count={stats.length} />
        ))}
      </div>
      <Dots count={stats.length} />
      <BigGear />
    </Chapter>
  );
}

/** "Girls reached" → "girls reached", but keep names like "WhatsApp" intact. */
const inSentence = (label: string) => (/^[A-Z][a-z]/.test(label) && !/^[A-Z][a-z]+[A-Z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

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

  return (
    <motion.div className="absolute inset-0 flex flex-col justify-center" style={{ y, opacity, pointerEvents }}>
      {stat.lead && <p className="text-xl font-medium sm:text-2xl">{stat.lead}</p>}
      <motion.p
        onClick={(e) => {
          burst({ x: e.clientX, y: e.clientY, count: 70 });
          if (stat.from !== undefined && stat.value !== null) toast(`Ding! 💬 ${stat.value - stat.from} new faces in the group chat.`);
          else toast("That number deserves a round of applause. 👏");
        }}
        whileTap={{ scale: 0.94 }}
        className="display w-fit origin-left cursor-pointer tabular-nums text-eli-yellow"
        style={{ scale, ["--display-size" as string]: stat.from !== undefined ? "min(22vw, 20dvh)" : "min(26vw, 28dvh)" }}
      >
        {text}
      </motion.p>
      <p className="text-2xl font-bold sm:text-4xl">
        {inSentence(stat.label)}.
        {isPlaceholder(stat) && <PlaceholderBadge className="ml-3 align-middle" />}
      </p>
      {stat.from !== undefined && stat.value !== null && <GrowthBars from={stat.from} to={stat.value} grow={grow} />}
      {stat.context && <p className="mt-3 text-lg font-medium text-white/90 sm:text-xl">{stat.context}</p>}
    </motion.div>
  );
}

/** Before/after bars plus the growth percentage, e.g. 387 → 705 = +82%. */
function GrowthBars({ from, to, grow }: { from: number; to: number; grow: MotionValue<number> }) {
  const max = Math.max(from, to);
  const afterWidth = useTransform(grow, [0, 1], [`${(from / max) * 100}%`, `${(to / max) * 100}%`]);
  const pct = Math.round(((to - from) / from) * 100);
  const badgeOpacity = useTransform(grow, [0.7, 1], [0, 1]);
  const badgeScale = useTransform(grow, [0.7, 1], [0.4, 1]);
  return (
    <div className="mt-5 w-full max-w-xl space-y-2">
      <div className="flex items-center gap-3">
        <span className="w-14 text-sm font-medium text-white/80">Before</span>
        <div className="h-5 flex-1"><div className="h-full rounded-full bg-white/35" style={{ width: `${(from / max) * 100}%` }} /></div>
        <span className="w-12 text-right text-sm font-bold tabular-nums">{from}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="w-14 text-sm font-medium text-white/80">Now</span>
        <div className="h-5 flex-1"><motion.div className="h-full rounded-full border-2 border-eli-charcoal bg-eli-yellow" style={{ width: afterWidth }} /></div>
        <motion.span className="w-12 text-right text-sm font-bold" style={{ opacity: badgeOpacity }}>{to}</motion.span>
      </div>
      {pct >= 20 && <motion.span
        className="eli-card inline-block origin-left -rotate-3 bg-eli-pink px-3 py-1 text-lg font-bold text-white"
        style={{ opacity: badgeOpacity, scale: badgeScale }}
      >
        +{pct}%
      </motion.span>}
    </div>
  );
}

function Dots({ count }: { count: number }) {
  const p = useChapterProgress();
  return (
    <div aria-hidden className="absolute bottom-24 left-5 flex gap-2 sm:left-10 lg:left-20">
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

function BigGear() {
  const p = useChapterProgress();
  const rotate = useTransform(p, [0, 1], [0, 360]);
  return (
    <motion.img
      aria-hidden
      src={shapes.gearIllustration}
      alt=""
      className="pointer-events-none absolute -bottom-40 -right-40 -z-10 w-[520px] opacity-25 sm:w-[700px]"
      style={{ rotate }}
    />
  );
}
