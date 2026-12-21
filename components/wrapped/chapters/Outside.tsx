"use client";

import { HiddenGear } from "@/lib/surprises";
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useTransform } from "motion/react";
import { RotateCw, Star } from "lucide-react";
import type { Partner, WrappedEvent } from "@/content/schema";
import { Chapter, useChapterProgress } from "../primitives/Chapter";
import { PhotoSlot } from "../primitives/PhotoSlot";
import { PlaceholderBadge } from "../primitives/PlaceholderBadge";
import { useMotionPref } from "@/lib/motion-pref";
import { track } from "@/lib/analytics";

const fmtDate = (d?: string) => {
  if (!d) return "Date to be confirmed";
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, day ?? 1).toLocaleDateString("en-NG", {
    day: day ? "numeric" : undefined,
    month: m ? "long" : undefined,
    year: "numeric",
  });
};

const cardColours = ["bg-eli-yellow text-eli-charcoal", "bg-white text-eli-charcoal", "bg-eli-purple text-white", "bg-eli-periwinkle text-eli-charcoal", "bg-eli-orange text-eli-charcoal", "bg-eli-teal text-eli-charcoal"];
const tilts = [-3, 2, -1.5, 3, -2.5, 1.5, -2];

/**
 * The year's events as a deck of tilted cards that slides sideways as the visitor
 * scrolls down (pinned). Tap a card to flip it and read the story behind it.
 */
export function Outside({ events, partners }: { events: WrappedEvent[]; partners: Partner[] }) {
  const { reduced } = useMotionPref();
  const sorted = [...events].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || (a.date ?? "9999").localeCompare(b.date ?? "9999"));

  return (
    <Chapter id="outside" pin={reduced ? undefined : Math.max(2.5, sorted.length * 0.55)} heading="We were outside!" innerClassName="justify-start!">
      <p className="mt-2 text-lg font-medium sm:text-xl">Our year in motion. Tap a card to flip it.</p>
      <Track reduced={reduced}>
        {sorted.map((e, i) => (
          <EventCard key={e.id} event={e} index={i} partners={partners} />
        ))}
        <li className="relative flex w-[60vw] shrink-0 items-center sm:w-[28vw]">
          <p className="headline">And that&apos;s just what we can fit here.</p>
          <HiddenGear id="outside" className="bottom-[22%] right-[10%]" />
        </li>
      </Track>
    </Chapter>
  );
}

function Track({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  const p = useChapterProgress();
  const ref = useRef<HTMLOListElement>(null);
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setShift(Math.max(0, el.scrollWidth - el.parentElement!.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const x = useTransform(p, [0.05, 0.95], [0, -shift]);

  if (reduced) {
    return (
      <div className="mt-8 overflow-x-auto pb-6">
        <ol ref={ref} className="flex w-max gap-6 px-1 py-4">{children}</ol>
      </div>
    );
  }
  return (
    <div className="mt-8 flex-1">
      <motion.ol ref={ref} className="flex w-max gap-8 px-1 py-6" style={{ x }}>
        {children}
      </motion.ol>
    </div>
  );
}

function EventCard({ event, index, partners }: { event: WrappedEvent; index: number; partners: Partner[] }) {
  const [flipped, setFlipped] = useState(false);
  const colour = cardColours[index % cardColours.length];
  const withPartners = partners.filter((p) => event.partnerIds?.includes(p.id));

  const flip = () => {
    setFlipped((f) => !f);
    if (!flipped) track("event_open", { id: event.id });
  };

  return (
    <motion.li
      className="w-[78vw] shrink-0 [perspective:1400px] sm:w-[42vw] lg:w-[30vw]"
      style={{ rotate: tilts[index % tilts.length] }}
      whileHover={{ rotate: 0, y: -8, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <button
        type="button"
        onClick={flip}
        aria-pressed={flipped}
        aria-label={`${event.name}: ${flipped ? "show photo side" : "read the story"}`}
        className="relative block h-[min(62dvh,560px)] w-full text-left"
      >
        <motion.div
          className="relative size-full [transform-style:preserve-3d]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
        >
          {/* Front */}
          <div className={`eli-card absolute inset-0 flex flex-col p-5 [backface-visibility:hidden] ${colour}`}>
            <div className="flex items-center justify-between text-sm font-bold">
              <span>{event.featured ? <span className="inline-flex items-center gap-1"><Star className="size-4 fill-current" aria-hidden /> Flagship</span> : event.category}</span>
            </div>
            <PhotoSlot photo={event.photos[0]} className="mt-4" />
            <h3 className="mt-auto pt-4 text-3xl font-bold leading-none tracking-tight sm:text-4xl">{event.name}</h3>
            <p className="mt-2 flex items-center justify-between text-sm font-medium">
              {fmtDate(event.date)}
              <span className="inline-flex items-center gap-1 opacity-80">Flip <RotateCw className="size-4" aria-hidden /></span>
            </p>
          </div>
          {/* Back */}
          <div className="eli-card absolute inset-0 flex flex-col overflow-y-auto bg-eli-charcoal p-6 text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <p className="eyebrow text-eli-yellow">The story</p>
            <h3 className="mt-2 text-3xl font-bold leading-tight">
              {event.name}
              {!event.confirmed && <PlaceholderBadge className="ml-2" />}
            </h3>
            <p className="mt-3 text-lg">{event.summary}</p>
            {withPartners.length > 0 && <p className="mt-auto pt-4 text-sm">With {withPartners.map((p) => p.name).join(", ")}</p>}
          </div>
        </motion.div>
      </button>
    </motion.li>
  );
}
