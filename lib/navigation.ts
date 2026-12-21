"use client";

import { chapters, chapterIndex, type ChapterId } from "./chapters";

/** Scroll to a chapter and move keyboard/screen-reader focus to its heading. */
export function goToChapter(id: ChapterId, reduced: boolean) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  const heading = section.querySelector<HTMLElement>("[data-chapter-heading]");
  heading?.focus({ preventScroll: true });
}

export function neighbour(id: ChapterId, step: 1 | -1): ChapterId | null {
  const i = chapterIndex(id) + step;
  return i >= 0 && i < chapters.length ? chapters[i].id : null;
}
