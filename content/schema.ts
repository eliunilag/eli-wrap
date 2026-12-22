/**
 * Content model for ELI Wrapped. Components never hard-code facts:
 * everything shown on the page comes from these types.
 * See docs/ARCHITECTURE.md §4.
 */

/** Every figure carries its provenance. Nothing ships unverified. */
export type Stat = {
  id: string;
  label: string;
  /** Wrapped-style lead-in shown before the big number, e.g. "In 2026, ELI reached" */
  lead?: string;
  /** null = not yet supplied */
  value: number | null;
  /** For growth figures: the starting value (e.g. 387 → 705). */
  from?: number;
  prefix?: string;
  suffix?: string;
  context?: string;
  status: "verified" | "placeholder";
  /** Where the figure came from, e.g. "Outreach report, Mar 2026" */
  source?: string;
  /** Role of the officer who checked it */
  verifiedBy?: string;
};

export type Photo = {
  /** Base path without extension, e.g. "/wrapped/2026/events/eld/01". Empty = placeholder slot. */
  src: string;
  /** Required: describes the image for screen readers. */
  alt: string;
  /** The story behind the photo (memory lane). */
  caption?: string;
  credit?: string;
  /** Minors in outreach photos must not be identifiable without written school permission. */
  consent: "cleared" | "pending";
};

export type EventCategory = "flagship" | "training" | "conference" | "outreach" | "community";

export type WrappedEvent = {
  id: string;
  name: string;
  /** ISO date "2026-03-14", or "2026-03" if the day is unknown. Omit if unknown. */
  date?: string;
  category: EventCategory;
  featured?: boolean;
  summary: string;
  story?: string;
  outcomes?: string[];
  stats?: Stat[];
  partnerIds?: string[];
  photos: Photo[];
  /** false until the event details are confirmed by ELI. */
  confirmed: boolean;
};

export type Partner = {
  id: string;
  name: string;
  role: string;
  years: number[];
  logo?: string;
  url?: string;
  /** false until ELI confirms the partnership for publication */
  confirmed: boolean;
};

export type PersonGroup = "leadership" | "builders" | "trainers" | "creatives" | "communicators" | "community";

export type Person = {
  name: string;
  role: string;
  group: PersonGroup;
  /** Deputies orbit on the outer ring; leads on the inner ring. */
  deputy?: boolean;
  photo?: Photo;
};

export type SocialPlatform = {
  platform: "instagram" | "linkedin" | "x";
  handle: string;
  url: string;
  followersStart: Stat;
  followersEnd: Stat;
  /** Platform-specific metrics. Never summed across platforms. */
  metrics: Stat[];
  topPosts: { title: string; url: string; why: string }[];
};

export type Edition = {
  year: number;
  title: string;
  tagline: string;
  intro: string[];
  identity: {
    pillars: { title: string; text: string }[];
    vision: string;
    mission?: string;
  };
  /** The "this year" side of the numbers toggle. */
  stats: Stat[];
  events: WrappedEvent[];
  learning: { area: string; description: string; partnerIds?: string[] }[];
  outreach: {
    headline: string;
    story: string;
    points: string[];
    stats: Stat[];
    photos: Photo[];
    partnerIds: string[];
  };
  /** The new Chair and her executives ("pink tablers"). */
  team: {
    chair: Person;
    tablers: Person[];
    /** Optional: a produced motion video of the team; replaces the built-in orbit animation. */
    video?: { src: string; poster?: string };
  };
  /** The wider community: members, volunteers, collaborators (executives live in `team`). */
  people: Person[];
  partners: Partner[];
  social: SocialPlatform[];
  /** The Chair's highlights (her update of 18 Dec 2026) and the posts of each month. */
  moments: {
    elimas: { gifts: number; sponsors: number; girls: number; giftsEach: string };
    siwes: { month: string; companies: string[]; registrations: number; attendance: number; flyer: { image: string; alt: string; date: string; venue: string } };
    /** ELi's own social posts for a month, shown as a swipeable deck. */
    october: Post[];
    /** November features (SIWES has its own chapter). */
    november: Post[];
    /** December posts (WCW). Empty until the picture arrives; each post becomes a screen. */
    december: Post[];
    padBank: { partner: string };
  };
  /** A real track to play behind the story, used with the owner's permission. Without one, ELi's own theme plays. */
  music?: Track;
  finale: { kicker: string; motto: { lead: string; lines: string[] }; turn: string; closing: string; signoff: string };
};

/** `src` is under /public, e.g. "/wrapped/audio/track.mp3". The credit shows on the last page and links to `url`. `loop` is the part to repeat, in seconds. */
export type Track = { src: string; credit: string; url: string; loop?: [start: number, end: number] };

/** One of ELi's published social posts (already public on @eliunilag). */
export type Post = {
  id: string;
  /** Small label, e.g. "Woman Crush Wednesday" or "1 October". */
  tag: string;
  title: string;
  /** One or two short lines, taken from the post itself. */
  caption: string;
  /** /wrapped/posts/<name>, built by `npm run images` from media-src/posts. */
  image: string;
  alt: string;
};
