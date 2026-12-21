"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useMotionPref } from "./motion-pref";
import { track } from "./analytics";

/**
 * Cute surprises: a shared confetti canvas, little sticker toasts, a cursor
 * sparkle trail, secret words, and the hidden sheriff star hunt.
 * Everything is decorative and respects reduced motion (toasts still show).
 */

export const GEAR_IDS = ["opening", "sheriff", "elimas", "wanted", "bank"] as const;
export type GearId = (typeof GEAR_IDS)[number];
const GEAR_KEY = "eli-wrapped-stars";

const colours = ["#de3054", "#7340ea", "#f1f333", "#23a094", "#ff611e", "#90a8ed", "#ffffff"];
type Kind = "confetti" | "hearts" | "stars";

type Burst = { x: number; y: number; count?: number; kind?: Kind; power?: number };
type Ctx = {
  burst: (b: Burst) => void;
  burstAt: (el: Element | null, b?: Omit<Burst, "x" | "y">) => void;
  toast: (text: string) => void;
  found: GearId[];
  collect: (id: GearId, el: Element | null) => void;
};
const SurpriseContext = createContext<Ctx>({
  burst: () => {}, burstAt: () => {}, toast: () => {}, found: [], collect: () => {},
});
export const useSurprise = () => useContext(SurpriseContext);

type Particle = {
  x: number; y: number; vx: number; vy: number; rot: number; vr: number;
  size: number; colour: string; kind: Kind | "sparkle"; life: number; max: number; shape: number;
};

export function SurpriseProvider({ children }: { children: React.ReactNode }) {
  const { reduced } = useMotionPref();
  const canvas = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const running = useRef(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [found, setFound] = useState<GearId[]>([]);
  const [prize, setPrize] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GEAR_KEY) ?? "[]") as GearId[];
      setFound(saved.filter((g) => GEAR_IDS.includes(g)));
    } catch {}
  }, []);

  // ---- particle engine (one canvas, one rAF loop that sleeps when idle) ----
  const loop = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    running.current = true;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dpr = devicePixelRatio || 1;
      if (c.width !== innerWidth * dpr) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      particles.current = particles.current.filter((p) => (p.life += dt) < p.max);
      for (const p of particles.current) {
        const drag = p.kind === "sparkle" ? 0.9 : 0.985;
        p.vx *= drag; p.vy = p.vy * drag + (p.kind === "hearts" ? 300 : p.kind === "sparkle" ? 40 : 900) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const fade = Math.min(1, (p.max - p.life) / 0.4);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.colour;
        ctx.strokeStyle = "#242423";
        ctx.lineWidth = 1.5;
        drawShape(ctx, p);
        ctx.restore();
      }
      if (particles.current.length) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); running.current = false; }
    };
    requestAnimationFrame(frame);
  }, []);

  const add = useCallback((ps: Particle[]) => {
    particles.current.push(...ps);
    if (particles.current.length > 900) particles.current.splice(0, particles.current.length - 900);
    if (!running.current) loop();
  }, [loop]);

  const burst = useCallback(({ x, y, count = 60, kind = "confetti", power = 1 }: Burst) => {
    if (reduced) return;
    add(Array.from({ length: count }, (_, i) => {
      const a = kind === "hearts" ? -Math.PI / 2 + (Math.random() - 0.5) * 1.6 : Math.random() * Math.PI * 2;
      const speed = (kind === "hearts" ? 250 : 380 + Math.random() * 520) * power * (0.5 + Math.random());
      return {
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - (kind === "hearts" ? 120 : 380 * power),
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12,
        size: kind === "confetti" ? 7 + Math.random() * 7 : 12 + Math.random() * 12,
        colour: kind === "hearts" ? (i % 3 ? "#de3054" : "#ffffff") : kind === "stars" ? (i % 2 ? "#f1f333" : "#ffffff") : colours[i % colours.length],
        kind, life: 0, max: 1.6 + Math.random() * 1.2, shape: i % 3,
      };
    }));
  }, [add, reduced]);

  const burstAt = useCallback((el: Element | null, b: Omit<Burst, "x" | "y"> = {}) => {
    const r = el?.getBoundingClientRect();
    burst({ x: r ? r.left + r.width / 2 : innerWidth / 2, y: r ? r.top + r.height / 2 : innerHeight / 2, ...b });
  }, [burst]);

  // ---- toasts ----
  const toastId = useRef(0);
  const toast = useCallback((text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  // ---- hidden sheriff stars (ids kept as "gears" for analytics continuity) ----
  const foundRef = useRef<GearId[]>([]);
  foundRef.current = found;
  const collect = useCallback((id: GearId, el: Element | null) => {
    const prev = foundRef.current;
    if (prev.includes(id)) return;
    const next = [...prev, id];
    foundRef.current = next;
    setFound(next);
    localStorage.setItem(GEAR_KEY, JSON.stringify(next));
    track("gear_found", { id, total: String(next.length) });
    burstAt(el, { kind: "stars", count: 30 });
    if (next.length === GEAR_IDS.length) {
      setTimeout(() => { setToasts([]); burst({ x: innerWidth / 2, y: innerHeight / 2, count: 200, power: 1.6 }); setPrize(true); }, 350);
    } else {
      toast(`Sheriff star ${next.length} of ${GEAR_IDS.length}! Keep looking, deputy…`);
    }
  }, [burst, burstAt, toast]);

  // ---- cursor sparkle trail (fine pointers only) ----
  useEffect(() => {
    if (reduced || !matchMedia("(pointer: fine)").matches) return;
    let lastT = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastT < 45) return;
      lastT = now;
      add([{
        x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60,
        rot: 0, vr: 3, size: 4 + Math.random() * 5, colour: Math.random() > 0.5 ? "#f1f333" : "#de3054",
        kind: "sparkle", life: 0, max: 0.7, shape: 0,
      }]);
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => removeEventListener("pointermove", onMove);
  }, [add, reduced]);

  // ---- secret words: type "eli" or "yeehaw" anywhere ----
  useEffect(() => {
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, [contenteditable]")) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-10);
      if (typed.endsWith("yeehaw")) {
        burst({ x: innerWidth / 2, y: innerHeight / 3, kind: "stars", count: 80 });
        toast("Yeehaw! The sheriff approves. 🤠");
        track("secret_word", { word: "yeehaw" });
        typed = "";
      } else if (typed.endsWith("eli")) {
        for (let i = 0; i < 5; i++) setTimeout(() => burst({ x: innerWidth * (0.15 + i * 0.175), y: innerHeight * 0.9, kind: "hearts", count: 18 }), i * 120);
        toast("You said the magic word. We love you too! 💖");
        track("secret_word", { word: "eli" });
        typed = "";
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [burst, toast]);

  return (
    <SurpriseContext.Provider value={{ burst, burstAt, toast, found, collect }}>
      {children}
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[95] size-full" />

      {/* Toasts */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[96] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.p
              key={t.id}
              initial={{ opacity: 0, y: 30, scale: 0.6, rotate: -6 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
              exit={{ opacity: 0, y: -10, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className="eli-card bg-eli-yellow px-4 py-2 text-center text-base font-bold text-eli-charcoal sm:text-lg"
            >
              {t.text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      {/* Gear counter: appears after the first find */}
      <AnimatePresence>
        {found.length > 0 && (
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            className="fixed bottom-5 left-5 z-[60] flex items-center gap-2 rounded-full border-2 border-eli-charcoal bg-eli-yellow py-1 pl-1 pr-3 text-sm font-bold text-eli-charcoal shadow-[3px_3px_0_#242423]"
            title="Sheriff stars found"
          >
            <GoldGearIcon className="size-7" />
            <span>
              {found.length}/{GEAR_IDS.length}
              <span className="sr-only"> sheriff stars found</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{prize && <Prize onClose={() => setPrize(false)} />}</AnimatePresence>
    </SurpriseContext.Provider>
  );
}

function drawShape(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size;
  if (p.kind === "hearts") {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.2, -s * 0.3, -s * 0.7, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.3, -s * 0.7, s * 0.6, -s * 0.2, 0, s * 0.3);
    ctx.fill(); ctx.stroke();
  } else if (p.kind === "stars" || p.kind === "sparkle") {
    // Four-point brand star
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? s * 0.18 : s * 0.5;
      const a = (i * Math.PI) / 4;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    if (p.kind === "stars") ctx.stroke();
  } else if (p.shape === 0) {
    ctx.fillRect(-s / 2, -s / 4, s, s / 2);
  } else if (p.shape === 1) {
    ctx.beginPath(); ctx.arc(0, 0, s / 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2, s / 2); ctx.lineTo(-s / 2, s / 2); ctx.closePath(); ctx.fill();
  }
}

/** A sheriff's star badge: six points with round tips, a pink centre. */
export function GoldGearIcon({ className = "" }: { className?: string }) {
  const pts = Array.from({ length: 12 }, (_, i) => {
    const r = i % 2 ? 9 : 18;
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    return `${(20 + r * Math.cos(a)).toFixed(2)},${(20 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  const tips = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    return [20 + 18 * Math.cos(a), 20 + 18 * Math.sin(a)];
  });
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <polygon points={pts} fill="#f1f333" stroke="#242423" strokeWidth="2" strokeLinejoin="round" />
      {tips.map(([x, y], i) => <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="2.6" fill="#f1f333" stroke="#242423" strokeWidth="1.6" />)}
      <circle cx="20" cy="20" r="5" fill="#de3054" stroke="#242423" strokeWidth="2" />
    </svg>
  );
}

/** A tiny sheriff star hidden somewhere in a chapter. Click it to collect. */
export function HiddenGear({ id, className = "" }: { id: GearId; className?: string }) {
  const { found, collect } = useSurprise();
  const ref = useRef<HTMLButtonElement>(null);
  const got = found.includes(id);
  return (
    <AnimatePresence>
      {!got && (
        <motion.button
          ref={ref}
          type="button"
          aria-label="A hidden sheriff star. Collect it!"
          onClick={() => collect(id, ref.current)}
          className={`absolute z-20 size-9 cursor-pointer rounded-full sm:size-10 ${className}`}
          animate={{ rotate: [-10, 10, -10] }}
          transition={{ rotate: { repeat: Infinity, duration: 2.4, ease: "easeInOut" } }}
          whileHover={{ scale: 1.35 }}
          exit={{ scale: 2, opacity: 0, transition: { duration: 0.3 } }}
        >
          <GoldGearIcon className="size-full drop-shadow-[2px_2px_0_#242423]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function Prize({ onClose }: { onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[94] grid place-items-center bg-eli-charcoal/70 p-5"
      onClick={onClose}
    >
      <motion.div
        role="dialog" aria-modal aria-labelledby="prize-title"
        initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: -3 }} exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        onClick={(e) => e.stopPropagation()}
        className="eli-card relative w-full max-w-sm bg-eli-pink p-8 text-center text-white"
      >
        <button ref={close} type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-white/15">
          <X className="size-5" />
        </button>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 6, ease: "linear" }} className="mx-auto w-24">
          <GoldGearIcon className="size-full" />
        </motion.div>
        <p className="eyebrow mt-4 text-eli-yellow">All 5 stars found</p>
        <h2 id="prize-title" className="western mt-2 text-4xl leading-tight">Honorary Deputy</h2>
        <p className="mt-3 text-lg">You found every hidden sheriff star. The sheriff and her pink tablers salute you. 🤠</p>
      </motion.div>
    </motion.div>
  );
}
