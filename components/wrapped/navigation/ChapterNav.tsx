"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ChevronDown, ChevronUp, Menu, X, Pause, Play } from "lucide-react";
import { chapters, chapterIndex, type ChapterId } from "@/lib/chapters";
import { goToChapter, neighbour } from "@/lib/navigation";
import { useMotionPref } from "@/lib/motion-pref";
import { brand } from "@/content/brand";

/**
 * Persistent navigation: progress bar, exit link, chapter counter,
 * Previous/Next, chapter menu and reduced-motion toggle.
 * Its colours follow the active chapter's theme.
 */
export function ChapterNav({ active }: { active: ChapterId }) {
  const { reduced, setReduced } = useMotionPref();
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  const current = chapters[chapterIndex(active)];
  const prev = neighbour(active, -1);
  const next = neighbour(active, 1);

  const go = (id: ChapterId | null) => {
    if (!id) return;
    setMenuOpen(false);
    goToChapter(id, reduced);
  };

  // Keyboard: J next, K previous, M menu, Esc close. Arrow keys are left alone
  // so they keep scrolling the page normally.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Not while the present is still wrapped or a dialog (e.g. the gear prize) is open.
      if (document.documentElement.dataset.unwrap === "wrapped") return;
      if (!menuOpen && document.querySelector('[aria-modal="true"], [aria-modal]')) return;
      if (e.key === "Escape") return setMenuOpen(false);
      if (e.key === "m" || e.key === "M") return setMenuOpen((o) => !o);
      if (menuOpen) return;
      if (e.key === "j" || e.key === "J") {
        if (next) { e.preventDefault(); go(next); }
      } else if (e.key === "k" || e.key === "K") {
        if (prev) { e.preventDefault(); go(prev); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const btn =
    "grid size-11 place-items-center rounded-full border-2 border-current transition hover:scale-105 disabled:opacity-30 disabled:hover:scale-100";

  return (
    <>
      <a href="#chapter-menu" className="sr-only-focusable fixed left-4 top-4 z-50 rounded bg-white px-3 py-2 text-eli-charcoal">
        Skip to chapter menu
      </a>

      {/* Progress bar */}
      <div className="fixed inset-x-0 top-0 z-40 h-1.5 bg-black/10" aria-hidden>
        <motion.div className="h-full origin-left bg-eli-pink" style={{ scaleX: progress }} />
      </div>

      <header className={`theme-${current.theme} pointer-events-none fixed inset-x-0 top-1.5 z-40 bg-transparent!`}>
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* ELI stamp (official file, 70px minimum) on a white tile so it reads on every chapter colour */}
          <a
            href={brand.site}
            aria-label={`${brand.name}: back to eliunilag.com`}
            className="pointer-events-auto block rounded-2xl border-2 border-eli-charcoal bg-white p-1.5 shadow-[3px_3px_0_#242423] transition hover:-rotate-3"
          >
            <img src={brand.logo.stampPink} alt="" width={70} height={68} className="block w-[70px]" />
          </a>
          <p className="sr-only" aria-live="polite">{current.title}</p>
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              className={btn}
              onClick={() => setReduced(!reduced)}
              aria-pressed={reduced}
              aria-label={reduced ? "Turn animations on" : "Reduce motion"}
              title={reduced ? "Turn animations on" : "Reduce motion"}
            >
              {reduced ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
            </button>
            <button
              type="button"
              id="chapter-menu"
              className={btn}
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-label="Open chapter menu"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* Previous / Next */}
      <nav
        aria-label="Chapter navigation"
        className={`theme-${current.theme} fixed bottom-4 right-4 z-40 flex flex-col gap-2 bg-transparent! sm:bottom-6 sm:right-6`}
      >
        <button type="button" className={btn} onClick={() => go(prev)} disabled={!prev} aria-label="Previous chapter">
          <ChevronUp className="size-5" aria-hidden />
        </button>
        <button type="button" className={btn} onClick={() => go(next)} disabled={!next} aria-label="Next chapter">
          <ChevronDown className="size-5" aria-hidden />
        </button>
      </nav>

      {menuOpen && <ChapterMenu active={active} onSelect={go} onClose={() => setMenuOpen(false)} />}
    </>
  );
}

function ChapterMenu({
  active,
  onSelect,
  onClose,
}: {
  active: ChapterId;
  onSelect: (id: ChapterId) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    document.querySelector<HTMLElement>("[data-menu-current]")?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.getElementById("chapter-menu")?.focus();
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chapters"
      className="theme-charcoal fixed inset-0 z-50 overflow-y-auto p-6 sm:p-10"
      onKeyDown={(e) => {
        // Keep Tab focus inside the dialog.
        if (e.key !== "Tab") return;
        const items = e.currentTarget.querySelectorAll<HTMLElement>("button");
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }}
    >
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <p className="text-sm font-medium opacity-70">Chapters</p>
        <button
          type="button"
          onClick={onClose}
          className="grid size-11 place-items-center rounded-full border-2 border-current"
          aria-label="Close chapter menu"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <ol className="mx-auto mt-6 max-w-3xl">
        {chapters.map((c) => (
          <li key={c.id} className="border-b border-white/15">
            <button
              type="button"
              onClick={() => onSelect(c.id)}
              data-menu-current={c.id === active ? "" : undefined}
              aria-current={c.id === active ? "step" : undefined}
              className="flex w-full items-baseline gap-4 py-4 text-left text-2xl font-bold transition hover:text-eli-yellow sm:text-4xl"
            >
              <span className={c.id === active ? "text-eli-yellow" : ""}>{c.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
