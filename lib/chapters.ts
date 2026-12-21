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
export type Theme = "pink" | "purple" | "charcoal" | "white" | "yellow" | "periwinkle" | "orange" | "teal" | "blush";

// 2026 story (pink cowgirl Western): walk into town, meet the new sheriff and her
// posse, see what went down, ride off into 2027. Two-tone pink/blush between
// night-sky bookends.
export const chapters = [
  { id: "opening", title: "Welcome to ELI Town", theme: "charcoal" },
  { id: "new-sheriff", title: "A new sheriff in town", theme: "blush" },
  { id: "numbers", title: "The town grew", theme: "pink" },
  { id: "elimas", title: "The first ELiMAS", theme: "blush" },
  { id: "siwes", title: "Town hall: Let's Talk SIWES", theme: "pink" },
  { id: "most-wanted", title: "Most wanted", theme: "blush" },
  { id: "pad-bank", title: "The ELI Pad Bank", theme: "pink" },
  { id: "finale", title: "Ride into 2027", theme: "charcoal" },
] as const satisfies readonly { id: string; title: string; theme: Theme }[];

export type ChapterId = (typeof chapters)[number]["id"];

export const chapterIndex = (id: ChapterId) => chapters.findIndex((c) => c.id === id);

export const chapterNumber = (id: ChapterId) => String(chapterIndex(id) + 1).padStart(2, "0");
