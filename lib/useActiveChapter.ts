"use client";

import { useEffect, useRef, useState } from "react";
import { chapters, type ChapterId } from "./chapters";

/**
 * Tracks which chapter is crossing the middle of the viewport, using one
 * IntersectionObserver. Also mirrors the active chapter into the URL hash,
 * so any chapter can be linked directly (/wrapped-2026/#beyond).
 */
export function useActiveChapter(): ChapterId {
  const [active, setActive] = useState<ChapterId>(chapters[0].id);
  const observed = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observed.current = true;
            setActive(entry.target.id as ChapterId);
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    for (const { id } of chapters) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Don't touch the URL until the observer has reported, or an incoming
    // #hash link would be wiped before the browser scrolls to it.
    if (!observed.current) return;
    const url = active === chapters[0].id ? location.pathname + location.search : `#${active}`;
    history.replaceState(null, "", url); // replace, so Back isn't flooded with chapter entries
  }, [active]);

  return active;
}
