/**
 * Chapter registry: the single source of chapter order. Scroll tracking,
 * Next/Previous, the chapter menu, the progress bar and the URL hash all read from here.
 *
 * Themes follow the brand pairings in app/globals.css. Adjacent chapters never
 * share a background. The opening is dark and cinematic (charcoal + brand-gradient glow).
 *
 * Scope (decided by the Chair, 19 Dec 2026): a Wrapped of the YEAR, not a biography of ELI.
 * History and identity chapters were removed; every chapter is about 2026.
 */
export type Theme = "pink" | "purple" | "charcoal" | "white" | "yellow" | "periwinkle" | "orange" | "teal";

export const chapters = [
  { id: "opening", title: "ELI Wrapped", theme: "charcoal" },
  { id: "new-sheriff", title: "A new sheriff in town", theme: "pink" },
  { id: "numbers", title: "We grew", theme: "purple" },
  { id: "elimas", title: "ELiMAS", theme: "charcoal" },
  { id: "siwes", title: "Let's Talk SIWES", theme: "yellow" },
  { id: "spotlight", title: "WCW & Volunteer of the Month", theme: "periwinkle" },
  { id: "outside", title: "We were outside!", theme: "pink" },
  { id: "pad-bank", title: "The ELI Pad Bank", theme: "white" },
  { id: "finale", title: "Be there, girlies", theme: "purple" },
] as const satisfies readonly { id: string; title: string; theme: Theme }[];

export type ChapterId = (typeof chapters)[number]["id"];

export const chapterIndex = (id: ChapterId) => chapters.findIndex((c) => c.id === id);

export const chapterNumber = (id: ChapterId) => String(chapterIndex(id) + 1).padStart(2, "0");
