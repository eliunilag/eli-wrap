"use client";

import { useRef, useState } from "react";
import { motion, useTransform } from "motion/react";
import { DoorOpen } from "lucide-react";
import { useSurprise } from "@/lib/surprises";
import { track } from "@/lib/analytics";
import type { Edition } from "@/content/schema";
import { brand } from "@/content/brand";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { BigStatement } from "../primitives/BigStatement";
import { Reveal } from "../primitives/Reveal";
import { Burst } from "../primitives/Burst";
import { goToChapter } from "@/lib/navigation";
import { NightSky } from "../SaloonDoors";

const hatLines = [
  "Yeehaw! 🤠",
  "Hats in the air!",
  "Another one! ⭐",
  "You really love a celebration, huh?",
  "The sheriff says that's enough… just kidding.",
  "Fine. Infinite yeehaws. You earned it.",
];

/** Throw your hat in the air, as many times as you like. */
function HatToss() {
  const { burstAt, toast } = useSurprise();
  const ref = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  return (
    <motion.button
      ref={ref}
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.9, rotate: -8 }}
      onClick={() => {
        burstAt(ref.current, { count: 110 + n * 20, power: 1.3, kind: n % 2 ? "confetti" : "stars" });
        toast(hatLines[Math.min(n, hatLines.length - 1)]);
        setN(n + 1);
        track("surprise", { what: "hat_toss" });
      }}
      className="plank mt-10 inline-flex items-center gap-3 bg-eli-yellow px-7 py-4 text-xl font-bold text-eli-charcoal"
    >
      <span aria-hidden className="text-2xl">🤠</span> Throw your hat
    </motion.button>
  );
}

/** Ride off into 2027: night falls over the hills, the sun sets, see you next year. */
export function Finale({ edition }: { edition: Edition }) {
  const f = edition.finale;
  return (
    <Chapter
      id="finale"
      heading={f.kicker}
      headingClassName="text-xl font-medium text-white/85 sm:text-2xl"
      innerClassName="items-center text-center text-white pb-[44dvh]!"
    >
      <NightSky className="-z-20" />
      <Sunset />
      <BigStatement lines={f.lines} className="display mt-6 [--display-size:clamp(2.6rem,7.4vw,5.8rem)]" stagger={0.25} />
      <Reveal className="mt-12 max-w-2xl">
        <p className="rule eyebrow text-eli-yellow">Next stop</p>
        <p className="headline mt-4">{f.turn}</p>
        <p className="western mt-5 text-3xl text-[#ff9db3] sm:text-4xl">{f.closing}</p>
      </Reveal>

      <HatToss />

      <Reveal className="mt-14 flex flex-col items-center gap-3">
        {/* Stamp alone is allowed; never the logotype alone. Official file, ≥ 70px. */}
        <img src={brand.logo.stampPink} alt="ELI" width={88} height={85} className="w-[88px]" />
        <p className="western text-2xl text-eli-yellow">{f.signoff}</p>
        <p className="text-sm font-medium text-white/75">{brand.handle} · {brand.university}</p>
      </Reveal>

      <button
        type="button"
        onClick={() => {
          goToChapter("opening", true);
          dispatchEvent(new Event("eli-wrapped:rewrap"));
        }}
        className="mt-10 inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4"
      >
        <DoorOpen className="size-4" aria-hidden /> Ride again from the top
      </button>

      <Burst />
    </Chapter>
  );
}

function Sunset() {
  const p = useChapterProgress();
  const y = useTransform(p, [0, 1], ["-20%", "30%"]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[50dvh] overflow-hidden">
      <motion.div
        style={{ y }}
        className="absolute -bottom-[22%] left-1/2 aspect-square w-[min(70vw,420px)] -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,#f1f333_0%,#ff9db3_55%,#de3054_100%)] opacity-90"
      />
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[35%] w-full">
        <path d="M0 150 C220 70 420 190 700 120 C980 50 1200 170 1440 110 L1440 300 L0 300 Z" fill="#7340ea" />
        <path d="M0 220 C300 160 520 260 820 200 C1080 150 1260 240 1440 200 L1440 300 L0 300 Z" fill="#242423" />
      </svg>
    </div>
  );
}
