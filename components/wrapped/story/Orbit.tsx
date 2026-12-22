"use client";

import { useRef, useState } from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useTransform, type MotionValue } from "motion/react";
import type { Edition, Person } from "@/content/schema";
import { sfx } from "@/lib/sound";
import { useScreenProgress } from "./progress";
import { useSurprise } from "@/lib/surprises";

const ringColours = ["#7340ea", "#f1f333", "#23a094", "#ff611e", "#90a8ed", "#ffffff"];
export const initials = (name: string) =>
  name.replace(/\(.*?\)/g, "").split(/[\s-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export function Orbit({ team, reduced }: { team: Edition["team"]; reduced: boolean }) {
  const p = useScreenProgress();
  const leads = team.tablers.filter((t) => !t.deputy);
  const deputies = team.tablers.filter((t) => t.deputy);

  // Ring angle (degrees): a steady spin plus extra spin while scrolling.
  const spin = useMotionValue(0);
  const last = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const onScreen = useInView(stage); // pause the orbit when it's off-screen (saves battery)
  useAnimationFrame((_, delta) => {
    if (reduced || !onScreen) return;
    const pv = p.get();
    const boost = Math.min(160, Math.abs(pv - last.current) * 4000);
    last.current = pv;
    spin.set(spin.get() + (delta / 1000) * (12 + boost));
  });
  const counterSpin = useTransform(spin, (a) => -a * 0.7);

  // First the Chair alone, big; then she settles into the middle and her tablers fly in.
  const chairScale = useTransform(p, [0.01, 0.08, 0.1, 0.42, 0.52], [0, 2.3, 2.2, 2.2, 1]);
  const chairRotate = useTransform(p, [0.01, 0.1], [-25, 0]);
  const ringOpacity = useTransform(p, [0.48, 0.58], [0, 1]);
  const { burst, toast } = useSurprise();
  const [yeehaws, setYeehaws] = useState(0);

  return (
    <div ref={stage} data-interactive className="relative aspect-square w-[min(86vw,400px,50dvh)]">
      {[31, 46].map((r) => (
        <motion.div
          key={r}
          aria-hidden
          className="absolute rounded-full border-2 border-dashed border-white/40"
          style={{ inset: `${50 - r}%`, opacity: reduced ? 1 : ringOpacity }}
        />
      ))}

      {/* The Chair: centre stage */}
      <motion.div
        className="absolute left-1/2 top-1/2 z-10 w-[30%] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
        style={reduced ? undefined : { scale: chairScale, rotate: chairRotate }}
        onClick={(e) => {
          sfx.win();
          burst({ x: e.clientX, y: e.clientY, kind: "stars", count: 40 });
          toast(yeehaws === 0 ? `👑 Madam Chair ${team.chair.name.split(" ")[0]} in the building.` : yeehaws === 1 ? "The Chair says: back to work, pink tablers! 💅🏾" : "Okay okay, she's busy now. 😄");
          setYeehaws((n) => n + 1);
        }}
      >
        {/* Tap feedback lives on an inner layer so it never fights the scroll-driven scale */}
        <motion.div whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.04 }}>
        <Avatar person={team.chair} colour="#ffffff" big />
        </motion.div>
      </motion.div>

      {leads.map((t, i) => (
        <Tabler key={t.name} person={t} index={i} count={leads.length} radius={31} size={12} spin={spin}
          progress={p} reduced={reduced} enter={[0.5, 0.68]} />
      ))}
      {deputies.map((t, i) => (
        <Tabler key={t.name} person={t} index={i} count={deputies.length} radius={46} size={10} spin={counterSpin}
          progress={p} reduced={reduced} enter={[0.62, 0.84]} offset={20} />
      ))}
    </div>
  );
}

function Tabler({
  person, index, count, radius, size, spin, progress, reduced, enter, offset = 0,
}: {
  person: Person; index: number; count: number; radius: number; size: number;
  spin: MotionValue<number>; progress: MotionValue<number>; reduced: boolean;
  enter: [number, number]; offset?: number;
}) {
  const { burst, toast } = useSurprise();
  // Each person flies in from far outside to their ring, one after another.
  const start = enter[0] + (index / count) * (enter[1] - enter[0]);
  const end = Math.min(1, start + 0.14);
  const r = useTransform(progress, [start, end], [reduced ? radius : radius * 2.4, radius]);
  const scale = useTransform(progress, [start, end], [reduced ? 1 : 0.2, 1]);
  const opacity = useTransform(progress, [start, Math.min(1, start + 0.05)], [reduced ? 1 : 0, 1]);
  const base = (index / count) * 360 + offset;
  const pos = (axis: "x" | "y") =>
    ([a, rr]: number[]) => {
      const t = ((a + base) * Math.PI) / 180;
      // Rounded so the server and browser render identical values (no hydration mismatch).
      return `${(50 + rr * (axis === "x" ? Math.cos(t) : Math.sin(t))).toFixed(2)}%`;
    };
  const left = useTransform([spin, r] as MotionValue<number>[], pos("x"));
  const top = useTransform([spin, r] as MotionValue<number>[], pos("y"));

  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:z-30"
      style={{ left, top, scale, opacity, width: `${size}%` }}
    >
      {/* Hover/tap scale on an inner layer: the outer scale is driven by scroll and must not be overwritten */}
      <motion.div
        whileHover={{ scale: 1.5 }}
        whileTap={{ scale: 1.15, rotate: 20 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        onClick={(e) => {
          sfx.pop();
          burst({ x: e.clientX, y: e.clientY, kind: "hearts", count: 12 });
          toast(`${person.name} · ${person.role} 💖`);
        }}
      >
        <Avatar person={person} colour={ringColours[index % ringColours.length]} />
      </motion.div>
    </motion.div>
  );
}

function Avatar({ person, colour, big = false }: { person: Person; colour: string; big?: boolean }) {
  const dark = colour === "#7340ea";
  return (
    <figure className="group relative flex flex-col items-center" title={`${person.name}, ${person.role}`}>
      <div
        className="grid aspect-square w-full place-items-center overflow-hidden rounded-full border-[3px] border-eli-charcoal shadow-[3px_3px_0_#242423]"
        style={{ background: colour }}
      >
        {person.photo?.src ? (
          <img src={`${person.photo.src}-${big ? 640 : 320}.webp`} alt="" className="size-full object-cover" draggable={false} />
        ) : (
          <span className={`font-bold tracking-tighter ${big ? "text-4xl sm:text-6xl" : "text-[clamp(10px,1.6dvh,18px)]"} ${dark ? "text-white" : "text-eli-charcoal"}`}>
            {initials(person.name)}
          </span>
        )}
      </div>
      {big ? (
        <figcaption className="mt-2 whitespace-nowrap rounded-full bg-eli-purple px-3 py-1 font-bold leading-tight text-white">
          <span className="block text-sm sm:text-lg">{person.name}</span>
          <span className="block text-[10px] font-medium text-eli-yellow sm:text-xs">{person.role}</span>
        </figcaption>
      ) : (
        // Name tag appears on hover
        <figcaption className="pointer-events-none absolute top-full mt-1 hidden whitespace-nowrap rounded-full bg-eli-purple px-2 py-0.5 text-[7px] font-bold text-white group-hover:block">
          {person.name} · {person.role}
        </figcaption>
      )}
    </figure>
  );
}
