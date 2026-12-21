"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Lightbulb } from "lucide-react";
import type { Edition } from "@/content/schema";
import { Chapter } from "../primitives/Chapter";
import { HiddenGear, useSurprise } from "@/lib/surprises";

const spots = [
  { x: 22, y: 30, colour: "bg-eli-pink text-white", tilt: -6 },
  { x: 72, y: 26, colour: "bg-eli-yellow text-eli-charcoal", tilt: 5 },
  { x: 48, y: 72, colour: "bg-eli-purple text-white", tilt: -3 },
];

/**
 * WCW & Volunteer of the Month are back. The stage is dark: move the spotlight
 * (mouse or finger) to find the featured faces. "Lights on" shows everyone.
 */
export function Spotlight({ spotlight }: { spotlight: Edition["moments"]["spotlight"] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<number[]>([]);
  const foundRef = useRef<number[]>([]); // pointermove fires faster than React re-renders
  const [lightsOn, setLightsOn] = useState(false);
  const { burst, toast } = useSurprise();
  const names = spotlight.names.slice(0, spots.length);

  const move = (e: React.PointerEvent) => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    el.style.setProperty("--x", `${x}%`);
    el.style.setProperty("--y", `${y}%`);
    names.forEach((n, i) => {
      if (foundRef.current.includes(i)) return;
      const dx = ((spots[i].x - x) / 100) * r.width;
      const dy = ((spots[i].y - y) / 100) * r.height;
      if (Math.hypot(dx, dy) < (r.width < 640 ? 50 : 70)) {
        foundRef.current = [...foundRef.current, i];
        setFound(foundRef.current);
        burst({ x: e.clientX, y: e.clientY, kind: "stars", count: 24 });
        toast(`Spotted: ${n}! ⭐`);
        if (foundRef.current.length === names.length) setTimeout(() => toast("You found all our featured faces! 💖"), 900);
      }
    });
  };

  return (
    <Chapter id="spotlight" heading="WCW & Volunteer of the Month are back." headingClassName="headline max-w-3xl">
      <p className="mt-2 text-lg font-medium">Move the spotlight to find who we featured. 🔦</p>
      <ul className="sr-only">{names.map((n) => <li key={n}>{n}</li>)}</ul>

      <div
        ref={stage}
        onPointerMove={move}
        onPointerDown={move}
        aria-hidden
        className="eli-card relative mt-6 h-[min(52dvh,440px)] w-full cursor-none touch-none overflow-hidden bg-eli-charcoal [--x:50%] [--y:50%] [--r:45px] sm:[--r:90px]"
      >
        <HiddenGear id="spotlight" className="bottom-[12%] right-[8%]" />
        {names.map((n, i) => {
          const s = spots[i];
          const hit = found.includes(i);
          return (
            <motion.div
              key={n}
              className={`eli-card absolute -translate-x-1/2 -translate-y-1/2 px-5 py-3 text-center ${s.colour}`}
              style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: s.tilt }}
              animate={hit ? { scale: [1, 1.25, 1] } : {}}
            >
              <p className="text-xs font-bold uppercase tracking-widest opacity-80">Featured</p>
              <p className="text-3xl font-bold sm:text-5xl">{n}</p>
            </motion.div>
          );
        })}
        {/* The dark, with a hole where the light is. Found names stay lit. */}
        <div
          className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-700"
          style={{
            opacity: lightsOn ? 0 : 1,
            background: "radial-gradient(circle at var(--x) var(--y), transparent 0, transparent var(--r), rgb(20 20 20 / 0.97) calc(var(--r) + 55px))",
          }}
        />
        {!lightsOn &&
          found.map((i) => (
            <div
              key={i}
              className="pointer-events-none absolute size-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(241_243_51/0.35),transparent_70%)]"
              style={{ left: `${spots[i].x}%`, top: `${spots[i].y}%` }}
            />
          ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => {
            setLightsOn((l) => !l);
            if (!lightsOn) toast(`Lights on! Say hi to ${names.slice(0, -1).join(", ")} & ${names[names.length - 1]} 👋🏾`);
          }}
          className="inline-flex items-center gap-2 rounded-full border-2 border-eli-charcoal bg-white px-4 py-2 font-bold"
        >
          <Lightbulb className="size-4" aria-hidden /> {lightsOn ? "Lights off" : "Lights on"}
        </button>
        <span className="text-sm font-medium">{found.length}/{names.length} found</span>
      </div>
    </Chapter>
  );
}
