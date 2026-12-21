"use client";

import { createContext, useContext, useRef } from "react";
import { useScroll, type MotionValue } from "motion/react";
import { chapters, chapterIndex, type ChapterId, type Theme } from "@/lib/chapters";
import { useMotionPref } from "@/lib/motion-pref";

/** Scroll progress of the current chapter (0 → 1). Pinned: while pinned. Flow: while on screen. */
const ProgressContext = createContext<MotionValue<number> | null>(null);
export const useChapterProgress = () => useContext(ProgressContext)!;

export const themeColor: Record<Theme, string> = {
  pink: "var(--color-eli-pink)",
  purple: "var(--color-eli-purple)",
  charcoal: "var(--color-eli-charcoal)",
  white: "#fff",
  yellow: "var(--color-eli-yellow)",
  periwinkle: "var(--color-eli-periwinkle)",
  orange: "var(--color-eli-orange)",
  teal: "var(--color-eli-teal)",
  blush: "var(--color-eli-blush)",
};

/**
 * One chapter.
 *  - flow (default): a normal section, at least one screen tall.
 *  - pinned: the section is `pin` screens tall and its content sticks to the screen
 *    while the visitor scrolls through it; children animate from useChapterProgress().
 *    With reduced motion, pinned chapters become normal flow sections.
 * Every chapter ends in a curvy wave (the brand's signature curvy line) in the next
 * chapter's colour, so chapters flow into each other instead of cutting like slides.
 */
export function Chapter({
  id,
  heading,
  headingClassName = "headline",
  before,
  level = 2,
  pin,
  className = "",
  innerClassName = "",
  children,
}: {
  id: ChapterId;
  heading: React.ReactNode;
  headingClassName?: string;
  /** Rendered above the heading (e.g. a small eyebrow line). */
  before?: React.ReactNode;
  /** The opening chapter is the page's h1; all others are h2. */
  level?: 1 | 2;
  /** Pin for this many screen-heights of scrolling. */
  pin?: number;
  className?: string;
  innerClassName?: string;
  children?: React.ReactNode;
}) {
  const { reduced } = useMotionPref();
  const ref = useRef<HTMLElement>(null);
  const pinned = !!pin && !reduced;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: pinned ? ["start start", "end end"] : ["start end", "end start"],
  });

  const i = chapterIndex(id);
  const chapter = chapters[i];
  const next = chapters[i + 1];
  const headingId = `${id}-heading`;
  const H = level === 1 ? "h1" : "h2";

  const content = (
    <>
      {before}
      <H id={headingId} data-chapter-heading tabIndex={-1} className={`${headingClassName} max-w-5xl outline-none`}>
        {heading}
      </H>
      {children}
    </>
  );

  const pad = "px-5 pb-28 pt-32 sm:px-10 lg:px-20";

  return (
    <ProgressContext.Provider value={scrollYProgress}>
      <section
        ref={ref}
        id={id}
        aria-labelledby={headingId}
        className={`theme-${chapter.theme} relative isolate overflow-x-clip ${className}`}
        style={pinned ? { height: `${pin * 100}dvh` } : undefined}
      >
        {pinned ? (
          <div className={`sticky top-0 flex h-dvh flex-col justify-center overflow-clip ${pad} ${innerClassName}`}>
            {content}
          </div>
        ) : (
          <div className={`relative flex min-h-dvh flex-col justify-center ${pad} ${innerClassName}`}>{content}</div>
        )}
        {next && <Wave color={themeColor[next.theme]} />}
      </section>
    </ProgressContext.Provider>
  );
}

function Wave({ color }: { color: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-10 h-[60px] w-full sm:h-[90px]"
    >
      <path
        d="M0,64 C180,120 360,0 540,40 C720,80 900,130 1080,70 C1260,10 1350,50 1440,40 L1440,120 L0,120 Z"
        fill={color}
      />
    </svg>
  );
}
