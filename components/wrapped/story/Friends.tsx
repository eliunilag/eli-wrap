"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { Heart, MessageCircle, Music2, Snowflake } from "lucide-react";

/**
 * ELi's own brand illustrations, brought to life. Only official artwork is used (docs/ARCHITECTURE.md §9);
 * all the character comes from how it moves. Everything here is decoration: hidden from screen readers,
 * never catches a tap, and holds still when the visitor prefers less motion.
 * Entrances are springs; the endless loops are CSS (globals.css) so they stay smooth on cheap phones.
 */
const ART = {
  hat: "shapes/layer-2-3.svg", // purple hard hat with a heart
  pinkHat: "illustrations/hard-cap.png",
  goggles: "illustrations/goggles.svg",
  pinkGear: "shapes/gear.svg",
  yellowGear: "shapes/layer-119.svg",
  fist: "shapes/layer-2.svg",
  spanner: "shapes/layer-2-1.svg",
  ruler: "shapes/ruler.svg",
  blocks: "shapes/layer-1.svg",
  coil: "shapes/cylinder.svg",
  burst: "shapes/layer-121.svg",
  star: "shapes/star-1.svg",
} as const;
export type ArtName = keyof typeof ART;
const src = (art: ArtName) => `/wrapped/branding/${ART[art]}`;

/** Fetch the artwork early so nobody pops in late. */
export function usePreloadArt() {
  useEffect(() => {
    for (const art of Object.keys(ART) as ArtName[]) new Image().src = src(art);
  }, []);
}

type Loop = "hop" | "sway" | "turn" | "turn-back" | "twinkle" | "beat" | "tighten" | "punch" | "bob";
const FROM = {
  top: { y: "-60vh", rotate: -20 },
  bottom: { y: "40vh" },
  left: { x: "-60vw", rotate: -40 },
  right: { x: "60vw", rotate: 40 },
  pop: { scale: 0, rotate: -60 },
} as const;

/** One illustration: arrives with a bounce, then keeps a little life of its own. `className` sets place and width. */
export function Friend({ art, className = "", from = "pop", loop = "bob", delay = 0.4, flow = false }: {
  art: ArtName; className?: string; from?: keyof typeof FROM; loop?: Loop; delay?: number;
  /** Sits in the page like text, instead of floating behind it. */
  flow?: boolean;
}) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none ${flow ? "" : "absolute -z-10"} ${className}`}
      initial={FROM[from]}
      animate={{ x: 0, y: 0, scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 170, damping: 12, delay }}
    >
      <img src={src(art)} alt="" draggable={false} className={`loop-${loop} block w-full`} style={{ animationDelay: `${delay + 0.7}s` }} />
    </motion.div>
  );
}

/** Two gears that really mesh: same teeth, opposite ways. */
export function Gears({ className = "", from = "bottom" }: { className?: string; from?: "bottom" | "left" | "right" }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute -z-10 ${className}`}
      initial={FROM[from]}
      animate={{ x: 0, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.3 }}
    >
      <img src={src("yellowGear")} alt="" className="loop-turn block w-full" />
      <img src={src("yellowGear")} alt="" className="loop-turn-back absolute left-[76%] top-[-50%] w-full" />
    </motion.div>
  );
}

const ICONS = { heart: Heart, chat: MessageCircle, note: Music2, snow: Snowflake };
/** Small icons drifting up (hearts, chats, notes) or down (snow), kept to the two sides so they stay off the words. */
export function Drift({ icons, colours, down = false, count = 12 }: { icons: (keyof typeof ICONS)[]; colours: string[]; down?: boolean; count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {Array.from({ length: count }, (_, k) => {
        const Icon = ICONS[icons[k % icons.length]];
        const size = 16 + ((k * 7) % 5) * 5;
        return (
          <span
            key={k}
            className={`absolute ${down ? "drift-down -top-12" : "drift-up -bottom-12"}`}
            style={{ left: `${(k * 5) % 13 + (k % 2 ? 80 : 1)}%`, animationDelay: `${((k * 0.83) % 5).toFixed(2)}s`, animationDuration: `${5 + (k % 4)}s` }}
          >
            <Icon width={size} height={size} color={colours[k % colours.length]} fill={icons[k % icons.length] === "heart" ? colours[k % colours.length] : "none"} strokeWidth={2.5} />
          </span>
        );
      })}
    </div>
  );
}

/** Headline letters that drop in one by one and squash as they land. */
export function Bouncy({ text, delay = 0.2, gap = 0.045 }: { text: string; delay?: number; gap?: number }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((c, k) => (
                <motion.span
                  key={k}
                  className="inline-block origin-bottom"
                  initial={{ opacity: 0, y: "-0.9em", scaleY: 1.3 }}
                  animate={{ opacity: 1, y: 0, scaleY: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 13, delay: delay + n++ * gap, opacity: { duration: 0.1, delay: delay + (n - 1) * gap } }}
                >
                  {c}
                </motion.span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/** Colours sweeping up the screen when the story moves to a new part. */
export function Sweep() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {["#7340ea", "#f1f333", "#de3054"].map((c, k) => (
        <motion.div
          key={c}
          className="absolute inset-x-[-20%] h-[120%] rounded-[50%/12%]"
          style={{ background: c }}
          initial={{ y: "100%" }}
          animate={{ y: "-110%" }}
          transition={{ duration: 0.75, delay: k * 0.07, ease: [0.6, 0, 0.3, 1] }}
        />
      ))}
    </div>
  );
}

/** Stickers slapped onto the right-hand corners of a photo (the left ones hold the logo and names). Put inside a `relative` box around it. */
export function Stickers({ art, sparkle = "star", delay = 0.7 }: { art: ArtName; sparkle?: ArtName; delay?: number }) {
  const wide = art === "goggles" || art === "spanner";
  return (
    <>
      <Friend art={sparkle} from="pop" loop="twinkle" delay={delay + 0.15} className="-right-5 -top-5 z-10 w-12" />
      <Friend art={art} from="pop" loop={art.includes("Gear") ? "turn" : "sway"} delay={delay} className={`-bottom-5 -right-4 z-10 ${wide ? "w-20" : "w-16"}`} />
    </>
  );
}
