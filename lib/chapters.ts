/**
 * Chapter registry: the single source of chapter order. Scroll tracking,
 * Next/Previous, the chapter menu, the progress bar and the URL hash all read from here.
 *
 * Themes follow the brand pairings in app/globals.css. Adjacent chapters never
 * share a background. The opening is dark and cinematic (charcoal + brand-gradient glow).
 *
 * Scope (decided by the Chair, 21 Dec 2026): a 100-day wrap of the new exec's first
 * session, October to December 2026. Not a year wrap, not a biography of ELI.
 */
export type Theme = "pink" | "purple" | "charcoal" | "white" | "yellow" | "periwinkle" | "orange" | "teal";

// The 100 days (Oct to Dec 2026), Spotify Wrapped style: one bold colour per screen.
export const chapters = [
  { id: "opening", title: "ELI Wrapped: 100 Days", theme: "charcoal" },
  { id: "new-sheriff", title: "A new sheriff in town", theme: "pink" },
  { id: "numbers", title: "We grew", theme: "purple" },
  { id: "elimas", title: "ELiMAS", theme: "yellow" },
  { id: "siwes", title: "Let's Talk SIWES", theme: "charcoal" },
  { id: "most-wanted", title: "WCW & Volunteer of the Month", theme: "periwinkle" },
  { id: "pad-bank", title: "The ELI Pad Bank", theme: "pink" },
  { id: "finale", title: "See you in 2027", theme: "purple" },
] as const satisfies readonly { id: string; title: string; theme: Theme }[];

export type ChapterId = (typeof chapters)[number]["id"];

export const chapterIndex = (id: ChapterId) => chapters.findIndex((c) => c.id === id);

export const chapterNumber = (id: ChapterId) => String(chapterIndex(id) + 1).padStart(2, "0");
