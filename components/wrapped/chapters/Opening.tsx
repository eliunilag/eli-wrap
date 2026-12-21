"use client";

import { motion, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Edition } from "@/content/schema";
import { brand } from "@/content/brand";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { goToChapter } from "@/lib/navigation";
import { useMotionPref } from "@/lib/motion-pref";
import { HiddenGear } from "@/lib/surprises";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Pinned, dark, cinematic opening. A glowing brand-gradient blob floats behind
 * heavy type; scrolling zooms *through* the title while the blob swells to fill
 * the screen, handing over to the pink "We are ELI" chapter.
 */
export function Opening({ edition }: { edition: Edition }) {
  return (
    <Chapter id="opening" level={1} hideLabel pin={2.2} headingClassName="display" heading={<Title edition={edition} />}>
      <Glow />
      <Eyebrow />
      <Intro edition={edition} />
      <Footer edition={edition} />
      <HiddenGear id="opening" className="right-[7%] top-[16%] opacity-80" />
    </Chapter>
  );
}

function Glow() {
  const p = useChapterProgress();
  const scale = useTransform(p, [0, 0.9], [1, 7]);
  const x = useTransform(p, [0, 0.9], ["0%", "-30%"]);
  const rotate = useTransform(p, [0, 1], [0, 90]);
  return (
    <>
      {/* soft purple light across the dark background */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(60%_60%_at_75%_20%,rgb(115_64_234/0.55),transparent_70%),radial-gradient(40%_40%_at_10%_90%,rgb(222_48_84/0.25),transparent_70%)]" />
      <motion.div
        aria-hidden
        className="absolute right-[-20%] top-[22%] -z-10 aspect-square w-[75vw] max-w-[520px] sm:right-[10%] sm:w-[36vw]"
        style={{ scale, x, rotate }}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 0.95, scale: 1 }}
        transition={{ duration: 1.4, ease }}
      >
        <div className="blob size-full" />
      </motion.div>
    </>
  );
}

function Eyebrow() {
  const p = useChapterProgress();
  const opacity = useTransform(p, [0, 0.15], [1, 0]);
  return (
    <motion.p
      className="eyebrow order-first mb-6 text-eli-yellow"
      style={{ opacity }}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease }}
    >
      {brand.name} · {brand.university}
    </motion.p>
  );
}

function Title({ edition }: { edition: Edition }) {
  const p = useChapterProgress();
  const scale = useTransform(p, [0, 0.6], [1, 6]);
  const opacity = useTransform(p, [0.35, 0.6], [1, 0]);
  const words = [
    { text: "ELI", cls: "text-white" },
    { text: "Wrapped", cls: "text-eli-yellow" },
    { text: `${edition.year}.`, cls: "text-white" },
  ];
  return (
    <>
      <span className="sr-only">{edition.title}</span>
      <motion.span aria-hidden className="block origin-[20%_50%]" style={{ scale, opacity, ["--display-size" as string]: "11.5vw" }}>
        {words.map((w, i) => (
          <span key={w.text} className="block overflow-hidden pb-[0.04em]">
            <motion.span
              className={`display block ${w.cls}`}
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.15 + i * 0.12 }}
            >
              {w.text}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </>
  );
}

function Intro({ edition }: { edition: Edition }) {
  const p = useChapterProgress();
  const opacity = useTransform(p, [0, 0.15], [1, 0]);
  return (
    <motion.div style={{ opacity }}>
      <motion.p
        className="mt-6 max-w-md text-lg text-white/90 sm:text-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.7 }}
      >
        {edition.tagline} {edition.intro[0]}
      </motion.p>
    </motion.div>
  );
}

function Footer({ edition }: { edition: Edition }) {
  const p = useChapterProgress();
  const { reduced } = useMotionPref();
  const opacity = useTransform(p, [0, 0.1], [1, 0]);
  return (
    <motion.div
      className="absolute bottom-8 left-5 right-20 flex items-end justify-between gap-4 sm:left-10 sm:right-28 lg:left-20"
      style={{ opacity }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 1 }}
    >
      <span className="hidden rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white/80 sm:inline-block">
        Jan — Dec {edition.year}
      </span>
      <motion.span aria-hidden className="mx-auto hidden size-11 place-items-center rounded-full bg-black/60 text-white sm:grid"
        animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
        <ArrowDown className="size-5" />
      </motion.span>
      <motion.button
        type="button"
        onClick={() => goToChapter("new-sheriff", reduced)}
        className="ml-auto inline-flex items-center gap-2 rounded-full bg-eli-yellow px-6 py-3.5 font-bold text-eli-charcoal"
        whileHover={{ scale: 1.05, rotate: -1.5 }}
        whileTap={{ scale: 0.95 }}
      >
        Enter the year <ArrowUpRight className="size-5" aria-hidden />
      </motion.button>
    </motion.div>
  );
}
