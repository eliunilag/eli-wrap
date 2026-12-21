"use client";

import { useRef, useState } from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useTransform, type MotionValue } from "motion/react";
import type { Edition, Person } from "@/content/schema";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { PlaceholderBadge } from "../primitives/PlaceholderBadge";
import { useMotionPref } from "@/lib/motion-pref";
import { GoldGearIcon, HiddenGear, useSurprise } from "@/lib/surprises";

const ringColours = ["#de3054", "#7340ea", "#f1f333", "#ffffff", "#ff9db3"];
export const initials = (name: string) =>
  name.replace(/\(.*?\)/g, "").split(/[\s-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const isPlaceholderName = (p: Person) => /to come/i.test(p.name);

/**
 * "A new sheriff is in town." The new Chair lands in the centre, then her
 * executives (the pink tablers) fly in and circle around her: team leads on the
 * inner ring, deputies on the outer ring turning the other way. Scroll drives the
 * entrance; the rings keep turning on their own, faster while the visitor scrolls.
 * If ELI produces its own motion video (team.video), it plays here instead.
 */
export function NewSheriff({ team }: { team: Edition["team"] }) {
  const { reduced } = useMotionPref();
  const placeholder = isPlaceholderName(team.chair) || team.tablers.some(isPlaceholderName);

  return (
    <Chapter
      id="new-sheriff"
      pin={reduced || team.video ? undefined : 3.4}
      heading={<Headline />}
      before={<p className="rule eyebrow mb-3 text-eli-pink">Breaking news</p>}
      headingClassName="display [--display-size:clamp(2.1rem,5.6vw,4.4rem)]"
      innerClassName="items-center text-center"
    >
      <Subline />
      <HiddenGear id="sheriff" className="bottom-[12%] left-[6%]" />
      {placeholder && <PlaceholderBadge className="mt-3" label="Names & photos to come" />}
      <ul className="sr-only">
        <li>{team.chair.name}, {team.chair.role}</li>
        {team.tablers.map((t, i) => <li key={i}>{t.name}, {t.role}</li>)}
      </ul>
      {team.video ? (
        <video
          className="eli-card mt-8 aspect-video w-full max-w-4xl bg-eli-charcoal object-cover"
          src={team.video.src}
          poster={team.video.poster}
          muted
          loop
          playsInline
          autoPlay={!reduced}
          controls={reduced}
          aria-label={`Video: ${team.chair.name} and the ELI executives`}
        />
      ) : (
        <Orbit team={team} reduced={reduced} />
      )}
    </Chapter>
  );
}

function Headline() {
  return <span className="block">A new sheriff is in town.</span>;
}

function Subline() {
  const p = useChapterProgress();
  const opacity = useTransform(p, [0.18, 0.3], [0, 1]);
  const y = useTransform(p, [0.18, 0.3], [20, 0]);
  return (
    <motion.p className="mt-2 text-lg font-medium text-eli-charcoal/80 sm:text-xl" style={{ opacity, y }}>
      …and she&apos;s got her pink tablers with her.
    </motion.p>
  );
}

function Orbit({ team, reduced }: { team: Edition["team"]; reduced: boolean }) {
  const p = useChapterProgress();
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

  const chairScale = useTransform(p, [0.02, 0.16], [0, 1]);
  const chairRotate = useTransform(p, [0.02, 0.16], [-25, 0]);
  const ringOpacity = useTransform(p, [0.22, 0.34], [0, 1]);
  const { burst, toast } = useSurprise();
  const [yeehaws, setYeehaws] = useState(0);

  return (
    <div ref={stage} className="relative mt-4 aspect-square w-[min(90vw,56dvh)]">
      {[31, 46].map((r) => (
        <motion.div
          key={r}
          aria-hidden
          className="absolute rounded-full border-2 border-dashed border-eli-charcoal/30"
          style={{ inset: `${50 - r}%`, opacity: reduced ? 1 : ringOpacity }}
        />
      ))}

      {/* The Chair: centre stage */}
      <motion.div
        className="absolute left-1/2 top-1/2 z-10 w-[30%] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
        style={reduced ? undefined : { scale: chairScale, rotate: chairRotate }}
        onClick={(e) => {
          burst({ x: e.clientX, y: e.clientY, kind: "stars", count: 40 });
          toast(yeehaws === 0 ? `Yeehaw! 🤠 Sheriff ${team.chair.name.split(" ")[0]} in the building.` : yeehaws === 1 ? "The sheriff says: get back to work, tablers! ⭐" : "Okay okay, she's busy now. 😄");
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
          progress={p} reduced={reduced} enter={[0.26, 0.5]} />
      ))}
      {deputies.map((t, i) => (
        <Tabler key={t.name} person={t} index={i} count={deputies.length} radius={46} size={10} spin={counterSpin}
          progress={p} reduced={reduced} enter={[0.42, 0.66]} offset={20} />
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
      {/* Badges: the sheriff's big star; a small one pinned on every tabler */}
      <GoldGearIcon
        className={`pointer-events-none absolute drop-shadow-[1px_1px_0_#242423] ${big ? "-right-[4%] top-[2%] w-[30%]" : "-bottom-[6%] -right-[10%] w-[42%]"}`}
      />
      {big ? (
        <figcaption className="mt-2 whitespace-nowrap rounded-full bg-eli-charcoal px-3 py-1 font-bold leading-tight text-white">
          <span className="block text-sm sm:text-lg">{person.name}</span>
          <span className="block text-[10px] font-medium text-eli-yellow sm:text-xs">{person.role}</span>
        </figcaption>
      ) : (
        // Name tag appears on hover
        <figcaption className="pointer-events-none absolute top-full mt-1 hidden whitespace-nowrap rounded-full bg-eli-charcoal px-2 py-0.5 text-[7px] font-bold text-white group-hover:block">
          {person.name} · {person.role}
        </figcaption>
      )}
    </figure>
  );
}
