"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useTransform } from "motion/react";
import { Heart, PartyPopper } from "lucide-react";
import type { Edition, Post, Stat } from "@/content/schema";
import { brand } from "@/content/brand";
import { HiddenGear, useSurprise } from "@/lib/surprises";
import { sfx, type SoundName } from "@/lib/sound";
import { track } from "@/lib/analytics";
import { useScreenProgress } from "./progress";
import { Orbit } from "./Orbit";
import { Gifts } from "./Gifts";

type Theme = "pink" | "purple" | "white" | "yellow" | "periwinkle" | "orange" | "teal";
type Api = { next: () => void; go: (i: number) => void };
export type Screen = {
  id: string;
  /** Which progress bar this screen belongs to. */
  part: string;
  /** Shown top-left, e.g. "October". */
  partLabel: string;
  /** Read out to screen readers. */
  label: string;
  theme: Theme;
  sound?: SoundName;
  /** Seconds the entrance animation takes (default 2.4). */
  duration?: number;
  /** Show "Tap to continue" on this screen even after the first few. */
  hint?: boolean;
  render: (api: Api) => React.ReactNode;
};

const ease = [0.22, 1, 0.36, 1] as const;

/** Lines that arrive one after another. */
function Lines({ children, delay = 0.15, gap = 0.35 }: { children: React.ReactNode[]; delay?: number; gap?: number }) {
  return (
    <>
      {children.map((c, k) => (
        <motion.div key={k} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay + k * gap, duration: 0.6, ease }}>
          {c}
        </motion.div>
      ))}
    </>
  );
}

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`eyebrow mb-4 ${className}`}>{children}</p>;
}

/** "ELi" inside an all-caps label: keep the i lowercase. */
const ELi = () => <>EL<span className="normal-case">i</span></>;

/** Oct · Nov · Dec, this month filled in. */
function MonthPills({ month, dark = false }: { month: 0 | 1 | 2; dark?: boolean }) {
  return (
    <div className="mb-6 flex justify-center gap-2" aria-hidden>
      {["Oct", "Nov", "Dec"].map((n, k) => (
        <span
          key={n}
          className={`rounded-full px-3 py-1 text-sm font-bold ${
            k === month ? (dark ? "bg-eli-yellow text-eli-charcoal" : "bg-eli-purple text-white") : dark ? "border-2 border-white/40 text-white/60" : "border-2 border-eli-charcoal/30 opacity-60"
          } ${k < month ? "line-through" : ""}`}
        >
          {n}
        </span>
      ))}
    </div>
  );
}

/* ---------------- Screens ---------------- */

function Intro() {
  const bands = ["#de3054", "#7340ea", "#f1f333", "#ff611e", "#90a8ed"];
  return (
    <>
      <div aria-hidden className="absolute inset-0 flex flex-col">
        {bands.map((c, k) => (
          <motion.div
            key={c}
            className="flex-1"
            style={{ background: c }}
            initial={{ x: k % 2 ? "100%" : "-100%" }}
            animate={{ x: "0%" }}
            transition={{ duration: 0.6, delay: 0.1 + k * 0.07, ease: [0.76, 0, 0.24, 1] }}
          />
        ))}
      </div>
      <motion.div
        className="relative rounded-[2rem] bg-white px-7 py-8 text-eli-charcoal shadow-[8px_8px_0_#7340ea]"
        initial={{ scale: 0.6, rotate: -6, opacity: 0 }}
        animate={{ scale: 1, rotate: -3, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.5 }}
      >
        <p className="eyebrow text-eli-pink"><ELi /> Wrapped</p>
        <h1 className="display mt-3 [--display-size:clamp(2.6rem,11vw,3.6rem)]">
          Our 100 days<br />in office{" "}
          <Heart aria-label="with love" className="inline size-[0.8em] fill-eli-pink align-[-0.08em] text-eli-pink" />
        </h1>
        <motion.p
          className="mt-6 inline-block rounded-full bg-eli-pink px-6 py-3 text-lg font-bold text-white"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 1.4 }}
        >
          Tap to start
        </motion.p>
      </motion.div>
    </>
  );
}

function SheriffLine() {
  const words = "A new sheriff is in town.".split(" ");
  return (
    <>
      <HiddenGear id="opening" className="right-[8%] top-[13%]" />
    <h2 className="display [--display-size:clamp(3rem,15vw,5.4rem)]">
      {words.map((w, k) => (
        <motion.span
          key={k}
          className="mr-[0.22em] inline-block"
          initial={{ opacity: 0, y: 40, rotate: -6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 0.15 + k * 0.18, type: "spring", stiffness: 260, damping: 18 }}
        >
          {w}
        </motion.span>
      ))}
    </h2>
    </>
  );
}

function Team({ team }: { team: Edition["team"] }) {
  const p = useScreenProgress();
  // The words wait until the Chair has had her moment (see Orbit).
  const line = useTransform(p, [0.44, 0.52], [0, 1]);
  const tip = useTransform(p, [0.94, 1], [0, 0.8]);
  return (
    <>
      <HiddenGear id="sheriff" className="bottom-[8%] left-[6%]" />
      <motion.p className="mb-4 text-xl font-bold" style={{ opacity: line }}>
        …and she&apos;s got her pink tablers with her.
      </motion.p>
      <Orbit team={team} reduced={false} />
      <motion.p className="mt-3 text-sm font-medium" style={{ opacity: tip }}>Tap a face to say hi 👋🏾</motion.p>
      <ul className="sr-only">
        <li>{team.chair.name}, {team.chair.role}</li>
        {team.tablers.map((t) => <li key={t.name}>{t.name}, {t.role}</li>)}
      </ul>
    </>
  );
}

function StatScreen({ stat }: { stat: Stat }) {
  const p = useScreenProgress();
  const { burst, toast } = useSurprise();
  const grow = useTransform(p, [0.15, 0.75], [0, 1], { clamp: true });
  const [n, setN] = useState(stat.from ?? 0);
  const landed = useRef(false);
  useMotionValueEvent(grow, "change", (g) => {
    if (stat.value === null) return;
    const from = stat.from ?? 0;
    setN(Math.round(from + (stat.value - from) * (1 - Math.pow(1 - g, 3))));
    if (g >= 1 && !landed.current) { landed.current = true; sfx.stat(); }
  });
  const strike = useTransform(p, [0.05, 0.2], [0, 1], { clamp: true });
  const badge = useTransform(p, [0.75, 0.9], [0, 1], { clamp: true });
  const badgeScale = useTransform(badge, [0, 1], [2.2, 1]);
  const pct = stat.from && stat.value !== null ? Math.round(((stat.value - stat.from) / stat.from) * 100) : 0;

  return (
    <>
      <p className="eyebrow text-eli-yellow">{stat.label}</p>
      {stat.lead && <p className="mt-3 text-xl font-medium">{stat.lead}</p>}
      {stat.from !== undefined && (
        <p className="relative mx-auto mt-3 w-fit text-4xl font-bold tabular-nums text-white/60">
          {stat.from.toLocaleString("en-NG")}
          <motion.svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute -inset-x-2 top-1/2 h-4 -translate-y-1/2">
            <motion.path d="M2 14 C30 4, 60 16, 98 6" fill="none" stroke="#f1f333" strokeWidth="6" strokeLinecap="round" style={{ pathLength: strike }} />
          </motion.svg>
        </p>
      )}
      <div className="relative" data-interactive>
        <motion.button
          type="button"
          onClick={(e) => {
            sfx.pop();
            burst({ x: e.clientX, y: e.clientY, count: 70 });
            if (stat.from !== undefined && stat.value !== null) toast(`Ding! 💬 ${stat.value - stat.from} new faces.`);
          }}
          whileTap={{ scale: 0.94 }}
          className="display tabular-nums text-eli-yellow [--display-size:clamp(6rem,34vw,10rem)]"
          aria-label={`${stat.value} ${stat.label}`}
        >
          {n.toLocaleString("en-NG")}
        </motion.button>
        {pct >= 20 && (
          <motion.span
            className="absolute -right-3 -top-1 rotate-12 rounded-full bg-eli-pink px-4 py-2 text-2xl font-bold text-white"
            style={{ opacity: badge, scale: badgeScale }}
          >
            +{pct}%
          </motion.span>
        )}
      </div>
      {stat.context && (
        <motion.p className="mt-2 max-w-xs text-xl font-medium" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }}>
          {stat.context}
        </motion.p>
      )}
    </>
  );
}

function MonthIntro({ month, name, done, line, dark = false }: { month: 0 | 1 | 2; name: string; done?: string; line?: string; dark?: boolean }) {
  return (
    <>
      <MonthPills month={month} dark={dark} />
      <Lines gap={0.45}>
        {[
          ...(done ? [<p key="d" className="mb-4 text-lg font-bold opacity-80">{done} ✔️</p>] : []),
          <p key="w" className="text-2xl font-bold">Welcome to</p>,
          <h2 key="n" className="display [--display-size:clamp(3.6rem,19vw,6.5rem)]">{name}.</h2>,
          ...(line ? [<p key="l" className="mt-4 text-xl font-medium">{line}</p>] : []),
        ]}
      </Lines>
    </>
  );
}

/** The bridge from the numbers into the month-by-month story. */
function MonthsReview() {
  const months = [["October", "bg-eli-orange"], ["November", "bg-eli-periwinkle"], ["December", "bg-eli-yellow"]];
  return (
    <>
      <Lines>
        {[
          <p key="a" className="text-2xl font-bold">Now…</p>,
          <h2 key="b" className="display mt-2 [--display-size:clamp(3rem,15vw,5rem)]">Let&apos;s review the months.</h2>,
        ]}
      </Lines>
      <div className="mt-10 flex flex-col items-center gap-3">
        {months.map(([name, colour], k) => (
          <motion.p
            key={name}
            className={`rounded-full px-7 py-2 text-2xl font-bold text-eli-charcoal ${colour}`}
            initial={{ opacity: 0, x: k % 2 ? 160 : -160, rotate: 0 }}
            animate={{ opacity: 1, x: 0, rotate: [-3, 2, -2][k] }}
            transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.9 + k * 0.25 }}
          >
            {name}
          </motion.p>
        ))}
      </div>
    </>
  );
}

function PostScreen({ post, kicker, dark = false }: { post: Post; kicker?: string; dark?: boolean }) {
  return (
    <>
      {kicker && (
        <motion.p className="mb-3 text-lg font-bold" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          {kicker}
        </motion.p>
      )}
      <motion.img
        src={`${post.image}-640.webp`}
        srcSet={`${post.image}-640.webp 640w, ${post.image}-1280.webp 1280w`}
        sizes="(max-width: 480px) 80vw, 360px"
        alt={post.alt}
        draggable={false}
        className="aspect-square w-[min(80vw,360px,calc(100dvh-375px))] rounded-[1.5rem] object-cover shadow-[0_18px_40px_rgb(0_0_0/0.3)]"
        initial={{ opacity: 0, scale: 0.8, rotate: -8 }}
        animate={{ opacity: 1, scale: 1, rotate: -2 }}
        transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.15 }}
      />
      <Lines delay={0.6} gap={0.25}>
        {[
          <p key="t" className={`eyebrow mt-6 ${dark ? "text-eli-yellow" : ""}`}>{post.tag}</p>,
          <h2 key="h" className="headline mt-1 [--headline-size:clamp(1.9rem,8vw,2.6rem)]">{post.title}</h2>,
          <p key="c" className="mx-auto mt-2 max-w-sm text-base font-medium opacity-90">{post.caption}</p>,
        ]}
      </Lines>
    </>
  );
}

/** SIWES 1 of 2: the name, then the flyer pops up under it. */
function SiwesFlyer({ flyer }: { flyer: Edition["moments"]["siwes"]["flyer"] }) {
  useEffect(() => {
    const t = setTimeout(() => sfx.pop(), 850);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <Lines gap={0.25}>
        {[
          <p key="k" className="text-lg font-bold">First up, the big one 👀</p>,
          <h2 key="h" className="display mt-1 [--display-size:clamp(2.6rem,14vw,4.2rem)]">Let&apos;s Talk SIWES.</h2>,
        ]}
      </Lines>
      <motion.img
        src={`${flyer.image}-640.webp`}
        srcSet={`${flyer.image}-640.webp 640w, ${flyer.image}-1280.webp 1280w`}
        sizes="(max-width: 480px) 82vw, 380px"
        alt={flyer.alt}
        draggable={false}
        className="mt-6 aspect-square w-[min(82vw,380px,46dvh)] rounded-[1.25rem] object-cover shadow-[0_18px_40px_rgb(0_0_0/0.3)]"
        initial={{ opacity: 0, scale: 0.2, rotate: -18, y: 120 }}
        animate={{ opacity: 1, scale: 1, rotate: -3, y: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 13, delay: 0.8 }}
      />
    </>
  );
}

/** SIWES 2 of 2: who spoke, and who pulled up. */
function SiwesPeople({ siwes }: { siwes: Edition["moments"]["siwes"] }) {
  const share = Math.round((siwes.attendance / siwes.registrations) * 100);
  const p = useScreenProgress();
  const [n, setN] = useState(0);
  const width = useTransform(p, [0.4, 0.85], ["0%", `${share}%`], { clamp: true });
  useMotionValueEvent(p, "change", (v) => {
    const g = Math.min(1, Math.max(0, (v - 0.4) / 0.45));
    setN(Math.round(siwes.attendance * g));
  });
  return (
    <>
      <p className="headline">We had ladies who interned at</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3" data-interactive>
        {siwes.companies.map((c, k) => (
          <motion.span
            key={c}
            drag
            dragSnapToOrigin
            whileDrag={{ scale: 1.15, rotate: 0 }}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: [-4, 3, -2][k % 3] }}
            transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.4 + k * 0.2 }}
            className="cursor-grab touch-none rounded-full bg-white px-6 py-2 text-2xl font-bold tracking-tight text-eli-charcoal"
          >
            {c}
          </motion.span>
        ))}
      </div>
      <motion.p className="headline mt-5 text-eli-yellow" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", delay: 1.1 }}>
        as our panelists!
      </motion.p>
      <motion.div className="mt-10 w-full" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}>
        <p className="text-xl font-bold">{siwes.registrations}+ girls signed up</p>
        <div aria-hidden className="mt-3 h-14 w-full overflow-hidden rounded-full bg-white/20">
          <motion.div className="flex h-full items-center justify-end rounded-full bg-eli-yellow pr-5 text-eli-charcoal" style={{ width }}>
            <span className="text-2xl font-bold tabular-nums">{n}</span>
          </motion.div>
        </div>
        <motion.p className="headline mt-4 text-eli-yellow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }}>
          {siwes.attendance} pulled up. 🙌🏾
        </motion.p>
      </motion.div>
    </>
  );
}

function PadJar({ partner }: { partner: string }) {
  const FULL = 20;
  const [hearts, setHearts] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const { burstAt, toast } = useSurprise();
  const give = () => {
    const n = hearts + 1;
    setHearts(n);
    sfx.pop();
    burstAt(button.current, { kind: "hearts", count: 10 });
    if (n === FULL) { sfx.win(); toast("The jar is full of love! 💕"); }
    else if (n === 5) toast("Every girl deserves to feel safe. 💗");
  };
  return (
    <>
      <HiddenGear id="bank" className="left-[5%] top-[13%]" />
      <p className="text-lg font-medium">With {partner}, so every girl feels safe when she needs an extra pad.</p>
      <div className="relative mt-6 w-44" aria-hidden>
        <div className="mx-auto h-4 w-[70%] rounded-t-xl bg-eli-yellow" />
        <div className="relative h-52 overflow-hidden rounded-[2.2rem] bg-white/95">
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap-reverse content-start justify-center gap-1">
            {Array.from({ length: Math.min(hearts, FULL) }, (_, k) => (
              <motion.span key={k} initial={{ y: -220, rotate: -30, opacity: 0 }} animate={{ y: 0, rotate: ((k * 37) % 40) - 20, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
                <Heart className="size-7 fill-eli-pink text-eli-charcoal" strokeWidth={2.5} />
              </motion.span>
            ))}
          </div>
          {hearts === 0 && <p className="absolute inset-x-0 top-1/3 text-sm font-bold text-eli-charcoal/40">Empty… for now</p>}
        </div>
      </div>
      <motion.button
        ref={button}
        type="button"
        onClick={give}
        whileTap={{ scale: 0.88 }}
        className="mt-6 inline-flex items-center gap-3 rounded-full bg-eli-yellow px-7 py-4 text-xl font-bold text-eli-charcoal"
      >
        <Heart className="size-6 fill-eli-pink" aria-hidden /> Add some love
      </motion.button>
      <p className="mt-2 text-sm font-medium text-white/80" aria-live="polite">
        {hearts === 0 ? "Tap to fill the jar" : `${hearts} ${hearts === 1 ? "heart" : "hearts"} of love`}
      </p>
    </>
  );
}

const popLines = ["Pop! Here's to 2027! 🎉", "Another one! 🎊", "You really like confetti, huh?", "Okay, one more…", "Fine. Infinite confetti. You earned it."];

/** The very last screen: sign-off, confetti, and back to the start. */
function SignOff({ finale, go }: { finale: Edition["finale"]; go: (i: number) => void }) {
  const { burstAt, toast } = useSurprise();
  const ref = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  return (
    <Lines gap={0.3}>
      {[
        // Stamp alone is allowed; official file, ≥ 70px.
        <img key="logo" src={brand.logo.stampPink} alt="ELi" width={144} height={140} className="mx-auto w-36" />,
        <p key="s" className="headline mt-5">{finale.signoff}</p>,
        <p key="h" className="mt-1 text-base font-medium">{brand.handle}</p>,
        <motion.button
          key="pop"
          ref={ref}
          type="button"
          whileTap={{ scale: 0.9, rotate: 8 }}
          onClick={() => {
            sfx.win();
            burstAt(ref.current, { count: 120 + n * 20, power: 1.3 });
            toast(popLines[Math.min(n, popLines.length - 1)]);
            setN(n + 1);
            track("surprise", { what: "popper" });
          }}
          className="mt-10 inline-flex items-center gap-3 rounded-full bg-eli-purple px-7 py-4 text-xl font-bold text-white"
        >
          <PartyPopper className="size-6" aria-hidden /> Pop the confetti
        </motion.button>,
        <button key="again" type="button" onClick={() => go(0)} className="mt-4 px-4 py-3 font-bold underline decoration-2 underline-offset-4">
          Watch it again
        </button>,
      ]}
    </Lines>
  );
}

/* ---------------- The story, in order ---------------- */

export function buildScreens(edition: Edition): Screen[] {
  const m = edition.moments;
  const [whatsapp, instagram, tiktok] = edition.stats;
  const [indep, wcwOct, girlChild] = [
    m.october.find((p) => p.id === "independence-day")!,
    m.october.find((p) => p.id === "wcw-october")!,
    m.october.find((p) => p.id === "girl-child-day")!,
  ];
  const [votm, wcwNov] = [m.november.find((p) => p.id === "votm-november")!, m.november.find((p) => p.id === "wcw-november")!];
  const f = edition.finale;

  return [
    { id: "start", part: "intro", partLabel: "", label: "Our 100 days in office. Tap to start", theme: "pink", render: () => <Intro /> },

    { id: "new-sheriff", part: "team", partLabel: "The team", label: "A new sheriff is in town", theme: "pink", sound: "win", render: () => <SheriffLine /> },
    { id: "pink-tablers", part: "team", partLabel: "The team", label: "The Chair and her pink tablers", theme: "pink", duration: 5.5, render: () => <Team team={edition.team} /> },

    {
      id: "we-grew", part: "growth", partLabel: "We grew", label: "We grew. Like, a lot.", theme: "purple",
      render: () => (
        <Lines gap={0.5}>
          {[
            <h2 key="a" className="display [--display-size:clamp(3.4rem,18vw,6rem)]">We grew.</h2>,
            <p key="b" className="display text-eli-yellow [--display-size:clamp(2.4rem,12vw,4rem)]">Like, a lot.</p>,
          ]}
        </Lines>
      ),
    },
    { id: "whatsapp", part: "growth", partLabel: "We grew", label: `WhatsApp community: from ${whatsapp.from} to ${whatsapp.value}`, theme: "purple", duration: 2.6, render: () => <StatScreen stat={whatsapp} /> },
    { id: "instagram", part: "growth", partLabel: "We grew", label: `Instagram: from ${instagram.from} to ${instagram.value}`, theme: "pink", duration: 2.6, render: () => <StatScreen stat={instagram} /> },
    { id: "tiktok", part: "growth", partLabel: "We grew", label: `TikTok: from ${tiktok.from} to ${tiktok.value}`, theme: "purple", duration: 2.6, render: () => <StatScreen stat={tiktok} /> },

    { id: "the-months", part: "october", partLabel: "Month by month", label: "Now, let's review the months", theme: "pink", sound: "month", render: () => <MonthsReview /> },
    { id: "october", part: "october", partLabel: "October", label: "Welcome to October", theme: "orange", sound: "month", render: () => <MonthIntro month={0} name="October" line="Here's what went down. 👇🏾" /> },
    { id: "october-independence", part: "october", partLabel: "October", label: indep.title, theme: "orange", render: () => <PostScreen post={indep} kicker="We kicked it off with…" /> },
    { id: "october-wcw", part: "october", partLabel: "October", label: `Woman Crush Wednesday: ${wcwOct.title}`, theme: "orange", render: () => <PostScreen post={wcwOct} kicker="Then our first WCW 💕" /> },
    { id: "october-girl-child", part: "october", partLabel: "October", label: girlChild.title, theme: "orange", render: () => <PostScreen post={girlChild} kicker="And we celebrated every girl." /> },

    { id: "november", part: "november", partLabel: "November", label: "Welcome to November", theme: "periwinkle", sound: "month", render: () => <MonthIntro month={1} name="November" done="That's October done" /> },
    { id: "november-siwes", part: "november", partLabel: "November", label: "Let's Talk SIWES", theme: "periwinkle", render: () => <SiwesFlyer flyer={m.siwes.flyer} /> },
    { id: "november-siwes-people", part: "november", partLabel: "November", label: `We had ladies who interned at ${m.siwes.companies.join(", ")} as our panelists. ${m.siwes.registrations}+ girls signed up, ${m.siwes.attendance} pulled up`, theme: "purple", duration: 3, render: () => <SiwesPeople siwes={m.siwes} /> },
    { id: "november-volunteer", part: "november", partLabel: "November", label: `Volunteer of the Month: ${votm.title}`, theme: "periwinkle", render: () => <PostScreen post={votm} kicker="Volunteer of the Month is back! 🙌🏾" /> },
    {
      id: "november-wcw", part: "november", partLabel: "November", label: `Woman Crush Wednesday: ${wcwNov.title}`, theme: "periwinkle",
      render: () => (<><HiddenGear id="wanted" className="right-[5%] top-[13%]" /><PostScreen post={wcwNov} kicker="And another WCW 💕" /></>),
    },

    { id: "december", part: "december", partLabel: "December", label: "Welcome to December", theme: "yellow", sound: "month", render: () => <MonthIntro month={2} name="December" done="That's November done" line="Saving the sweetest for last. 🎄" /> },
    ...m.december.map((post, k): Screen => ({
      id: `december-${post.id}`, part: "december", partLabel: "December", label: post.title, theme: "yellow",
      render: () => <PostScreen post={post} kicker={k === 0 ? "First, December's WCW 💕" : undefined} />,
    })),
    {
      id: "december-elimas", part: "december", partLabel: "December", label: "ELiMAS, a first since ELi began", theme: "yellow",
      render: () => (
        <Lines gap={0.5}>
          {[
            <p key="a" className="eyebrow text-eli-purple">A first since <ELi /> began</p>,
            <h2 key="b" className="display mt-3 [--display-size:clamp(4rem,22vw,7rem)]">ELiMAS.</h2>,
            <p key="c" className="mt-3 text-xl font-medium">{m.elimas.girls} girls. {m.elimas.sponsors} sponsors. Presents for everyone.</p>,
          ]}
        </Lines>
      ),
    },
    { id: "december-elimas-gifts", part: "december", partLabel: "December", label: "Open the ELiMAS presents", theme: "yellow", hint: true, render: () => <Gifts elimas={m.elimas} /> },
    {
      id: "december-pad-bank", part: "december", partLabel: "December", label: "The ELi Pad Bank", theme: "pink",
      render: () => (
        <Lines gap={0.45}>
          {[
            <p key="a" className="text-xl font-bold">And to wrap it up…</p>,
            <h2 key="b" className="display mt-3 [--display-size:clamp(3.2rem,16vw,5.4rem)]">The <span className="normal-case">ELi</span> Pad Bank.</h2>,
          ]}
        </Lines>
      ),
    },
    { id: "december-pad-bank-jar", part: "december", partLabel: "December", label: "Fill the Pad Bank jar with love", theme: "pink", hint: true, render: () => <PadJar partner={m.padBank.partner} /> },

    {
      id: "that-was-100-days", part: "end", partLabel: "100 days", label: f.kicker, theme: "purple",
      render: () => (
        <Lines gap={0.55}>
          {[
            <p key="k" className="mb-6 text-xl font-bold">{f.kicker}</p>,
            ...f.lines.map((l, k) => (
              <p key={l} className={`display [--display-size:clamp(2.6rem,13vw,4.4rem)] ${k === f.lines.length - 1 ? "text-eli-yellow" : ""}`}>{l}</p>
            )),
          ]}
        </Lines>
      ),
    },
    {
      id: "for-the-girls", part: "end", partLabel: "100 days", label: f.motto, theme: "pink",
      render: () => {
        const [line, hearts] = [f.motto.replace(/\s*💕$/, ""), f.motto.match(/💕$/) ? " 💕" : ""];
        return (
          <Lines gap={0.5}>
            {line.split(", ").map((part, k, all) => (
              <p key={part} className={`display [--display-size:clamp(2.4rem,12vw,4rem)] ${k === 0 ? "" : "mt-3"} ${k === all.length - 1 ? "text-eli-yellow" : ""}`}>
                {part.replace(/\.$/, "")}{k < all.length - 1 ? "," : "."}{k === all.length - 1 ? hearts : ""}
              </p>
            ))}
          </Lines>
        );
      },
    },
    {
      id: "see-you-in-2027", part: "end", partLabel: "See you in 2027", label: `${f.turn} ${f.closing}`, theme: "purple", sound: "win",
      render: () => (
        <Lines gap={0.7}>
          {[
            <p key="t" className="headline">{f.turn}</p>,
            <p key="c" className="display mt-10 text-eli-yellow [--display-size:clamp(3.2rem,16vw,5rem)]">{f.closing}</p>,
          ]}
        </Lines>
      ),
    },
    { id: "this-is-eli", part: "end", partLabel: "The end", label: f.signoff, theme: "yellow", render: ({ go }) => <SignOff finale={f} go={go} /> },
  ];
}
