# ELI Wrapped 2026: Technical Architecture & Development Breakdown

**Engineering Ladies Initiative · University of Lagos**
Route: `/wrapped-2026` · Status: planning · Last updated: 19 Dec 2026

---

## 0. Confirmed decisions

| Decision | Choice |
| --- | --- |
| Feel | Hybrid: bold Wrapped-style visuals with elegant storytelling, **within the ELI Brand Guidelines** (see §9) |
| Navigation | **Tap-through stories** (changed 21 Dec 2026, see the last section). The scroll-driven design in §1, §3 and §5 is superseded. |
| Audience | Everyone: members, alumni, prospective members, partners, sponsors, public |
| Period | **2026 only.** Changed 19 Dec 2026 at the Chair's request ("it turned into a biography"): the history and identity chapters were removed, and so was the All-time toggle. Sections below that mention history are superseded. |
| Codebase | New Next.js app in this folder, built so `/wrapped-2026` can be moved into the main ELI site later |
| First deliverable | This architecture document + the content collection template (`docs/CONTENT-COLLECTION.md`) |

### What "all of history, 2026 highlighted" changes

The original 10-chapter plan only covered one year. Covering ELI's whole history needs three additions:

1. **A new "How we got here" chapter** that walks from ELI's founding to 2026, year by year.
2. **An "All time / 2026" toggle on the numbers chapter.** Visitors flip between ELI's all-time impact and this year's, which is a Wrapped-style reveal in itself.
3. **Year tags on partners and people.** Partners and past leadership show which year(s) they were part of ELI.

The data model separates **history** (maintained once and added to each year) from an **edition** (one year's Wrapped). Next year, ELI Wrapped 2027 is a new edition file plus one line added to the history.

---

## 1. Chapter map (11 chapters)

| # | ID | Chapter | Content | Interaction |
| --- | --- | --- | --- | --- |
| 01 | `opening` | ELI Wrapped 2026 | Logo, title animation, "Let's get into it" | Start button / scroll |
| 02 | `we-are-eli` | Before everything else, we are ELI | The three mission pillars from the brand guidelines (Education, Empowerment, Skill Building) as "We educate / We empower / We build", plus the official vision | Statements reveal one at a time |
| 03 | `our-story` | **How we got here** *(new)* | Founding → each year's defining milestone → 2026 | Horizontal year rail; click a year to open it |
| 04 | `numbers` | The year, in numbers | Girls reached, sessions, members, collaborations | Count-up on view; **All time ↔ 2026** toggle |
| 05 | `outside` | We were outside! | 2026 events, Engineering Ladies Day featured | Interactive event timeline + photo galleries |
| 06 | `learning` | The learning era | Training, mentorship, industry exposure, partners | Animated learning pathway |
| 07 | `beyond` | The future doesn't start at the university gates | Secondary school outreach, menstrual hygiene, STEM encouragement | Emotional full-bleed story + impact figures |
| 08 | `people` | The people behind ELI | 2026 team by role + "Leaders through the years" | Filterable photo wall (no ranking) |
| 09 | `partners` | Better together | Collaborators, tagged with year(s) | Logo wall; tap to see what each partner did |
| 10 | `online` | ELI on the internet | Instagram, LinkedIn and X measured separately | Platform tabs; links to original posts |
| 11 | `finale` | This is ELI | We came together / We built / We became (sentence case) + share card | Generate and share a card, replay |

---

## 2. Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | **Next.js (App Router) + TypeScript** | Each chapter is a React component |
| Animation | **Motion** (`motion/react`) | The package formerly called Framer Motion, same API |
| Styling | **Tailwind CSS v4** + CSS variables for brand tokens | Tokens live in one place so ELI's real brand colours can be swapped in |
| Icons | Lucide | |
| Share cards | `html-to-image` | Renders a hidden DOM card to PNG in the browser |
| Images | `sharp` script → AVIF/WebP at fixed sizes | Optimised before build, see §7 |
| Testing | Playwright + `@axe-core/playwright` | Smoke tests and accessibility checks |
| Hosting | **Static export** (`output: 'export'`) | Runs on any host (Vercel, Netlify, cPanel, GitHub Pages) and can be merged into the main site whatever its setup. No backend. |

> If the main ELI website is already a Next.js app, the `app/wrapped-2026`, `components/wrapped`, `content` and `public/wrapped` folders move across as they are.

---

## 3. Folder structure

```
ELI WRAP/
├── app/
│   ├── layout.tsx                  # fonts, metadata defaults
│   ├── page.tsx                    # redirects to /wrapped-2026 during development
│   └── wrapped-2026/
│       ├── page.tsx                # <WrappedExperience edition={edition2026} history={history} />
│       └── opengraph-image.png     # link preview for WhatsApp / X / LinkedIn
│
├── components/wrapped/
│   ├── WrappedExperience.tsx       # story engine: renders chapters, provides context
│   ├── chapters/
│   │   ├── Opening.tsx             # "ELI Wrapped: 100 days." with a day counter
│   │   ├── NewSheriff.tsx          # the Chair + her pink tablers in orbit
│   │   ├── Numbers.tsx             # "We grew": huge before/after counters
│   │   ├── Elimas.tsx              # the first ELiMAS presents
│   │   ├── Siwes.tsx               # Let's Talk SIWES
│   │   ├── Months.tsx              # October posts deck; November WCW & Volunteer of the Month
│   │   ├── PadBank.tsx             # the ELI Pad Bank jar of hearts
│   │   └── Finale.tsx              # see you in 2027
│   ├── Intro.tsx                   # the way in: "Your 100 days are ready"
│   ├── navigation/
│   │   ├── ProgressBar.tsx
│   │   ├── ChapterNav.tsx          # Prev / Next / "03 / 11"
│   │   ├── ChapterMenu.tsx         # jump-to overlay
│   │   └── MotionToggle.tsx        # reduced-motion switch
│   ├── primitives/
│   │   ├── Chapter.tsx             # <section> wrapper: id, theme, aria-labelledby
│   │   ├── Reveal.tsx              # fade/slide in on view
│   │   ├── CountUp.tsx             # animated number, accessible
│   │   ├── BigStatement.tsx        # oversized headline lines
│   │   ├── Gallery.tsx             # lazy grid + lightbox with stories
│   │   └── PlaceholderBadge.tsx    # flags unverified data in dev builds
│   └── share/
│       ├── ShareCard.tsx           # 1080×1920 and 1080×1080 card layouts
│       └── ShareSheet.tsx          # generate, share, download, copy link
│
├── lib/
│   ├── chapters.ts                 # chapter registry (single source of order)
│   ├── useActiveChapter.ts         # IntersectionObserver hook
│   ├── useReducedMotionPref.ts
│   ├── analytics.ts                # track() wrapper, no-op until a provider is chosen
│   └── share.ts                    # Web Share API + download fallback
│
├── content/
│   ├── schema.ts                   # TypeScript types for all content
│   ├── brand.ts                    # ELI palette tokens, theme pairings, handles, links
│   ├── history.ts                  # founding + one entry per year (all-time)
│   └── editions/
│       └── 2026.ts                 # this year's Wrapped content
│
├── public/wrapped/
│   ├── branding/                   # copied from Documents/Brand Guidelines: Logos/*.svg, logomark, illustrations, social icons
│   ├── history/                    # archive photos by year
│   └── 2026/
│       ├── events/<event-id>/      # optimised event photos
│       ├── outreach/
│       ├── people/
│       └── partners/               # partner logos (with permission)
│
├── media-src/                      # original photos from Drive, NOT committed (gitignored)
├── scripts/
│   ├── optimize-images.ts          # media-src → public/wrapped (AVIF + WebP, 3 widths)
│   └── check-content.ts            # fails the production build on placeholders
├── tests/
│   └── wrapped.spec.ts
└── docs/
    ├── ARCHITECTURE.md             # this file
    └── CONTENT-COLLECTION.md       # what the ELI team must supply
```

---

## 4. Content model

All copy, figures and media references are kept in `content/`, so components contain no hard-coded facts. This is what lets Wrapped 2027 reuse the same build.

```ts
// content/schema.ts

/** Every figure carries its provenance. Nothing ships unverified. */
export type Stat = {
  id: string;                  // "girls-reached"
  label: string;               // "Girls reached"
  value: number | null;        // null = not yet supplied
  suffix?: string;             // "+", "%"
  context?: string;            // "Pad outreach · Eletu Odibo Senior High School"
  status: "verified" | "placeholder";
  source?: string;             // "Outreach report, Mar 2026" / "Instagram Insights export"
  verifiedBy?: string;         // role, e.g. "General Secretary"
};

export type Photo = {
  src: string;                 // "/wrapped/2026/events/eld/01" (no extension; AVIF/WebP chosen at render)
  alt: string;                 // required: describes the image
  caption?: string;            // the story behind it (memory lane)
  credit?: string;
  consent: "cleared" | "pending";  // see §10, minors in outreach photos
};

export type Event = {
  id: string;                  // "engineering-ladies-day"
  name: string;
  date: string;                // ISO "2026-03-14"; "2026-03" if day unknown
  category: "flagship" | "training" | "conference" | "outreach" | "community";
  featured?: boolean;          // Engineering Ladies Day = true
  summary: string;             // 1–2 sentences for the timeline
  story?: string;              // longer text for the expanded view
  outcomes?: string[];
  stats?: Stat[];              // attendance etc.
  partnerIds?: string[];
  photos: Photo[];
};

export type Partner = {
  id: string;
  name: string;                // "Sanitary Aid NG"
  role: string;                // "Community outreach"
  years: number[];             // [2025, 2026], drives year tags
  logo?: string;
  url?: string;
  confirmed: boolean;
};

export type Person = {
  name: string;
  role: string;                // "Chair", "Vice Chair (Design)"
  group: "leadership" | "builders" | "trainers" | "creatives" | "communicators" | "community";
  photo?: Photo;
};

export type SocialPlatform = {
  platform: "instagram" | "linkedin" | "x";
  handle: string;              // "@eliunilag"
  url: string;
  followersStart: Stat;        // 1 Jan
  followersEnd: Stat;          // 31 Dec (or capture date)
  metrics: Stat[];             // platform-specific: reach, impressions, engagement. Never summed across platforms.
  topPosts: { title: string; url: string; why: string }[];
};

export type HistoryYear = {
  year: number;
  headline: string;            // "ELI is founded"
  summary: string;
  leadership?: { name: string; role: string }[];
  milestones: string[];
  photo?: Photo;
};

export type History = {
  foundedYear: number | null;
  foundingStory: string;
  years: HistoryYear[];        // add one entry per year
  allTimeStats: Stat[];        // powers the "All time" side of the toggle
};

export type Edition = {
  year: number;                // 2026
  title: string;               // "ELI Wrapped 2026"
  tagline: string;             // "A year of building. A year of becoming."
  identity: { pillars: { title: string; text: string }[]; vision: string; mission?: string };
  stats: Stat[];               // the "2026" side of the toggle
  events: Event[];
  learning: { area: string; description: string; partnerIds?: string[] }[];
  outreach: { headline: string; story: string; stats: Stat[]; photos: Photo[]; partnerIds: string[] };
  people: Person[];
  partners: Partner[];
  social: SocialPlatform[];
  finale: { lines: string[]; closing: string };
  shareCard: { headline: string; line: string };
};
```

**Placeholder rule.** Any `Stat` with `status: "placeholder"`, or a `value` of `null`, appears in development with a visible **PLACEHOLDER** badge. `scripts/check-content.ts` runs before `next build` and **fails the production build** if any of the following are present:
- a placeholder `Stat`,
- a `Partner` with `confirmed: false`,
- a `Photo` with `consent: "pending"`,
- an empty `alt`.

This makes the brief's rule ("no fake counters or random figures") something the build enforces, not something people have to remember.

---

## 5. Story engine and navigation

One chapter registry drives scroll, buttons, the menu, the progress bar and the URL, so the navigation systems can't disagree with each other.

```ts
// lib/chapters.ts
export const chapters = [
  { id: "opening",    title: "ELI Wrapped",            theme: "yellow"     },
  { id: "we-are-eli", title: "We are ELI",             theme: "white"      },
  { id: "our-story",  title: "How we got here",        theme: "charcoal"   },
  { id: "numbers",    title: "The year, in numbers",   theme: "purple"     },
  { id: "outside",    title: "We were outside!",       theme: "pink"       },
  { id: "learning",   title: "The learning era",       theme: "periwinkle" },
  { id: "beyond",     title: "Beyond the classroom",   theme: "charcoal"   },
  { id: "people",     title: "The people behind ELI",  theme: "white"      },
  { id: "partners",   title: "Better together",        theme: "teal"       },
  { id: "online",     title: "ELI on the internet",    theme: "orange"     },
  { id: "finale",     title: "This is ELI",            theme: "purple"     },
] as const;
```

**Behaviour**

1. **Active chapter.** `useActiveChapter` watches every `<section id>` with one `IntersectionObserver` (`rootMargin: "-50% 0px -50% 0px"`). The section crossing the middle of the screen is active.
2. **Progress bar.** Fills by scroll position across the whole page (`useScroll`). Chapter ticks are marked on it.
3. **Counter.** Shows `03 / 11` and the chapter title.
4. **Next / Previous.** `document.getElementById(next).scrollIntoView({ behavior })`, where `behavior` is `"auto"` when reduced motion is on. Afterwards, focus moves to the chapter heading (`tabIndex={-1}`) so screen-reader and keyboard users follow along.
5. **Chapter menu.** A full-screen overlay listing all chapters. Choosing one closes the overlay and uses the same scroll function.
6. **Keyboard.** `J` for next, `K` for previous (arrow keys keep scrolling normally), `M` for the menu, `Esc` to close overlays. Shortcuts are ignored while typing in inputs.
7. **URL.** The active chapter is written to the hash with `history.replaceState` (`/wrapped-2026#beyond`), so any chapter can be linked directly. On load, the page scrolls to the hash.
8. **Theme changes.** The page background colour animates to the active chapter's `theme`, giving the "changing backgrounds" effect without hard cuts.
9. **Exit.** A persistent "← eliunilag.com" link sits in the top-left corner.
10. **Replay.** In the finale, scrolls to the top and resets the reveal animations.

**Scroll style.** Native page scrolling (no scroll hijacking, no scroll-snap). Key chapters are **pinned** (`<Chapter pin={n}>`): the section is n screens tall and its content sticks while scroll progress drives the animation (opening zoom-through, "We are ELI" pillars, number reveals, sideways event deck). Every chapter ends in a curvy brand wave in the next chapter's colour, and tilted marquees of brand values run between some chapters. With reduced motion, pinned chapters render as normal sections. Chapters are at least one screen tall and can be longer when the content needs it (timeline, people wall). Hijacked scrolling breaks reading on slow phones and with assistive technology.

---

## 6. Animation system

| Primitive | Behaviour | Reduced motion |
| --- | --- | --- |
| `Reveal` | Fades in and rises 24px when 30% visible; plays once | Appears with no movement |
| `BigStatement` | Lines slide up one after another, 120ms apart | All lines shown together |
| `CountUp` | Counts 0 → value over ~1.6s with ease-out when in view | Final value shown immediately |
| Background shapes | Slow, gentle drifting circles and shapes | Static |
| Chapter background | Colour fades over 600ms | Instant |

- `<MotionConfig reducedMotion="user">` wraps the experience. A **visible toggle** in the nav also turns motion off and is saved in `localStorage`, for visitors whose operating system setting is off but who still want less motion.
- **Accessible counters.** The animated digits are `aria-hidden`. A visually hidden span holds the final value ("100 plus girls reached"), so screen readers never hear a number changing.
- Only `transform` and `opacity` are animated, never layout properties, to keep scrolling smooth on low-end Android phones.

---

## 7. Media pipeline

The source photos are in Google Drive (morning session, pad outreach, movie night, training, dinner, tech conference).

1. **Curate.** Pick about 6–12 photos per event and **check consent** (see §10).
2. **Download** them into `media-src/<edition>/<section>/` (gitignored).
3. **Optimise.** `npm run images` runs `scripts/optimize-images.mts` with `sharp`:
   - AVIF + WebP at widths 640 / 1280 / 1920,
   - EXIF stripped (removes phone GPS location data),
   - a tiny blurred placeholder generated for each image.
4. **Reference** each photo in content by its base path, with `alt`, `caption` and `consent`.
5. Pages render `<picture>` with `srcset` and `loading="lazy"`. Only the opening chapter's hero image loads eagerly.

Video (later phase): muted, `playsInline`, poster frame, never autoplays with sound, and only loads when near the screen.

---

## 8. Share card

At the finale, the visitor chooses a format: **Square 1080×1080** (the default, which is ELI's standard social post size per the brand guidelines) or Story 1080×1920 (for Instagram/WhatsApp Status). The card is rendered in the browser. The card uses the pink or purple background, the stamp at 70px+, Nightly for the year, Space Grotesk for the copy, and sentence-case headlines.

```
ELI 2026
A year of learning, connecting and building.
Engineering has more room for women because we're making room.
[ headline stat ]
@eliunilag · eliunilag.com/wrapped-2026
```

**How it works**
1. `ShareCard` is rendered off-screen at its real pixel size.
2. Wait for `document.fonts.ready` and for every `<img>` on the card to finish decoding, otherwise the PNG can come out with missing fonts or blank images.
3. `toPng(node, { pixelRatio: 1 })` turns the card into a PNG.
4. **Mobile:** if `navigator.canShare({ files })` works, open the native share sheet (Instagram Stories, WhatsApp, X). **Otherwise** download the PNG.
5. Separate buttons: **Copy link**, **Share on X**, **Share on LinkedIn**, **Share on WhatsApp**. These use plain intent URLs, so no third-party scripts are loaded.

All card assets (logo, fonts) are served from the same site, otherwise the browser blocks the canvas from exporting the image.

**Link previews.** `app/wrapped-2026/opengraph-image.png` is a static 1200×630 image, plus `og:` and `twitter:` meta tags, so links pasted into WhatsApp, LinkedIn and X show a proper preview.

---

## 9. Visual system: ELI Brand Guidelines

Source of truth: `Documents/Brand Guidelines/` (*ELI Brand Guidelines*, Brand Assets, Logos). These replace the purple/lime/cream palette proposed in the original brief.

### Colour tokens

```css
:root {
  --eli-pink:       #DE3054;  /* PRIMARY */
  --eli-purple:     #7340EA;  /* SECONDARY */
  --eli-teal:       #23A094;  /* accent */
  --eli-yellow:     #F1F333;  /* accent */
  --eli-orange:     #FF611E;  /* accent */
  --eli-periwinkle: #90A8ED;  /* accent */
  --eli-charcoal:   #242423;  /* text, outlines, hard shadows */
  --eli-white:      #FFFFFF;
}
```

### Chapter themes (brand-compliant text pairings)

The brand rule is **white text only on pink and purple, never black.** The other pairings below were checked against WCAG AA contrast.

| Background | Text colour | Contrast | Allowed use |
| --- | --- | --- | --- |
| Pink `#DE3054` | White | 4.5 : 1 | Body text at 18px+ (borderline), headlines, numbers |
| Purple `#7340EA` | White | 5.8 : 1 | All text |
| Charcoal `#242423` | White | 15.9 : 1 | All text |
| White | Charcoal | 15.9 : 1 | All text |
| Yellow `#F1F333` | Charcoal | 13 : 1 | All text |
| Periwinkle `#90A8ED` | Charcoal | 6.7 : 1 | All text |
| Orange `#FF611E` | Charcoal | 5.2 : 1 | All text. **White fails (3.0 : 1).** |
| Teal `#23A094` | Charcoal | 4.8 : 1 | All text. **White only for headlines 24px+ (3.2 : 1).** |

Chapter themes in `lib/chapters.ts`:
`opening` yellow · `we-are-eli` white · `our-story` charcoal · `numbers` purple · `outside` pink · `learning` periwinkle · `beyond` charcoal · `people` white · `partners` teal · `online` orange · `finale` purple.

The opening uses **yellow, not pink**: the horizontal logo's "Engineering Ladies Initiative" wordmark is charcoal, and the brand forbids dark text on pink or purple. The finale (purple) therefore uses the **stamp alone**, which is allowed.

### Typography

| Role | Font | Rules from the guidelines |
| --- | --- | --- |
| Display (big Wrapped moments, numbers) | **Space Grotesk Bold**, set tight (−0.055em) | Never smaller than 50px. Chosen over Nightly after the dark, heavy-grotesque reference look (Dec 2026), and because the Nightly demo has no digits. |
| Accent | **Nightly** (`.groovy`) | Accents only, ≥ 50px, once licensed. |
| Headlines + body + UI | **Space Grotesk** (Google Fonts, open licence) | Headlines no smaller than **30px**. Body line-height **150%** (never below 140%), left-aligned with a ragged right edge. |

- **No all-caps or all-lowercase headlines.** This changes the brief's copy. "WE EDUCATE." becomes "We educate.", "THIS IS ELI." becomes "This is ELI.", and so on. Big impact still comes from size, weight and colour, which also fits the brand voice: *"we would never be caught shouting."*
- Small UI labels (chapter counter "03 / 11", tags) may use Space Grotesk with letter-spacing, but in sentence case.
- **⚠ Font licence.** The supplied file is `Nightydemo.otf`, a *demo* version. Demo fonts usually don't permit commercial or web use. **This one has no digits or full stops:** "2026", the big numbers and the "." at the end of headlines currently fall back to Space Grotesk. ELI needs a licensed **Nightly web font (WOFF2)** before launch. Until then, development uses the demo file locally, and the fallback is Space Grotesk Bold.

### Logo usage

- The **horizontal logo** (`Logos/Logo-horizontally stacked.svg`) is the primary logo, used in the opening chapter and the finale. The **stamp** (`Logos/Primary.svg`) is used in the nav bar and on the share card.
- Minimum sizes: stamp **70px** wide, horizontal logo **200px** wide.
- Clear space around the logo: at least **½ the stamp's width**.
- Never add effects (shadow, gradient, transparency), distort, recolour, outline, rotate, or attach other text to the stamp. **"ELI Wrapped 2026" is set as separate type next to the logo, never fused into a lockup.**
- Use the pink or purple logo on palette colours. Use the black or white logo **only on photos**, with a 10–20% black tint over the photo.
- Use the official SVG files only. Never recreate the logo.

### Graphic language

- **Signature curvy lines** and the **illustration library** (`Brand Assets/Illustrations`: gear, goggles, hard cap; `Brand Assets/Assets`: cylinder, ruler, gear, stars) are used for the moving background shapes. Don't invent new illustrations: additions need approval from the Design Team Lead, the Vice Chair for Design and the Chair.
- **How they move:** `components/wrapped/story/Friends.tsx` animates the official artwork (hop, punch, mesh, twinkle, drift). The artwork itself is unchanged: no faces or new characters without approval. Loops are CSS transforms and stop for visitors who prefer less motion. The logo never moves with them.
- **Bold charcoal outlines and solid offset shadows** (no blur) on cards and number tiles echo the stamp and the colour-palette artwork, e.g. `box-shadow: 6px 6px 0 var(--eli-charcoal)`. ⚠ This is never applied to the logo itself.
- **Icons:** used sparingly, preferably in the primary pink. Social icons come from `Brand Assets/Assets` (Instagram, LinkedIn, X/Twitter, Facebook).

### Photography

- Warm, inviting and simple, in high resolution. Show subjects as part of something bigger. Feature Nigerian women, which ELI's own event photos do naturally.
- Text over photos needs a 10–20% black tint (or stronger, if needed for contrast).

### Partners

Partner logos on the "Better together" wall are shown at equal visual size. Any **ELI + partner lockup** follows the guidelines: ELI logo on the left or on top, a dividing vertical line, a gap equal to the stamp's size, and only for **officially approved** partnerships.

---

## 10. Privacy, consent and accuracy

- **Minors.** The outreach chapter involves secondary school girls. Use photos where faces are not identifiable (backs, hands, wide shots) **unless** the school has given written permission for publication. Photos are marked `consent: "pending"` until cleared, and the build refuses to ship pending photos.
- **Members and people wall.** Confirm that everyone named or pictured agrees to appear. Offer a "remove me" contact on the page.
- **Partner logos.** Use them only with each partner's permission. If permission isn't given, show the partner's name in text.
- **Statistics.** Every figure needs a `source`. Social media numbers come from each platform's own analytics export, kept per platform and **never combined** (Instagram reach ≠ LinkedIn impressions).
- **History.** Founding dates and past leadership must come from ELI records or alumni confirmation, not memory alone.

---

## 11. Performance and accessibility budget

| Target | Budget |
| --- | --- |
| Largest Contentful Paint (mid-range Android, 4G) | < 2.5s |
| JavaScript loaded on first visit (compressed) | < 180 KB |
| Opening chapter total weight | < 600 KB |
| Each gallery photo (1280w AVIF) | < 150 KB |
| Cumulative Layout Shift | < 0.05 |
| Lighthouse Accessibility | ≥ 95 |

**Accessibility checklist**
- Each chapter is a `<section aria-labelledby>` with a real heading, in the order h1 (opening) → h2 (chapters) → h3.
- There is a skip link to the chapter menu.
- Every control is a `<button>` or `<a>` and works with the keyboard. Focus outlines stay visible.
- The gallery lightbox keeps keyboard focus inside it, closes with `Esc`, and supports `←` / `→`.
- All images have `alt` text; purely decorative shapes use `aria-hidden`.
- Text never sits on photos without a dark overlay strong enough for AA contrast.
- Without JavaScript, the page still shows every chapter's content, just without animation.

---

## 12. Analytics

`lib/analytics.ts` exposes `track(event, props)`. It does nothing until ELI picks a provider. Privacy-friendly options: **Vercel Web Analytics**, **Plausible**, **Umami**. GA4 also works.

| Event | When | Answers |
| --- | --- | --- |
| `chapter_view` `{ id }` | A chapter becomes active (once per visit) | Which chapters people explore |
| `finale_reached` | The finale chapter becomes active | Completion rate |
| `toggle_numbers` `{ to }` | All time ↔ 2026 | Interest in history |
| `event_open` `{ id }` | A timeline event is expanded | Most interesting events |
| `share_generate` `{ format }` | A card is generated | Share intent |
| `share_click` `{ channel }` | A share or copy button is pressed | Which platforms people share to |

Shared links carry `?utm_source=instagram|linkedin|x|whatsapp&utm_campaign=wrapped-2026`, so traffic sources can be told apart.

---

## 13. Development breakdown

Estimates assume one developer working part-time and **all content collected**. Content collection is the critical path.

### Phase 1: Content collection (ELI team, runs alongside Phase 2)
- Send `docs/CONTENT-COLLECTION.md` to the leadership, secretariat and social media team.
- Download and curate the Drive photos, and get consent.
- Get the official logo files and brand colours.
- **Deliverable:** a complete `content/editions/2026.ts` and `content/history.ts` with no placeholders.

### Phase 2: Foundation (≈ 3–4 days)
- [ ] Scaffold Next.js + TypeScript + Tailwind v4 + Motion, with static export.
- [ ] Copy the official logos, illustrations and icons into `public/wrapped/branding`. Brand tokens + theme pairings (§9), Space Grotesk via `next/font`, Nightly via `next/font/local`, and the `Chapter` / `Reveal` / `CountUp` / `BigStatement` primitives.
- [ ] `content/schema.ts`, plus a 2026 edition and history files filled with clearly marked placeholders.
- [ ] `check-content.ts` connected to `prebuild`.
- [ ] Story engine: chapter registry, `useActiveChapter`, progress bar, Previous/Next, menu, hash sync, keyboard, motion toggle.
- **Deliverable:** all 11 chapters scrollable with placeholder layouts.

### Phase 3: Chapters (≈ 7–9 days)
- [ ] 01 Opening: logo and title animation, background shapes, start button.
- [ ] 02 We are ELI: three statements plus vision.
- [ ] 03 Our story: year rail, year detail panel.
- [ ] 04 Numbers: count-up tiles, All time ↔ 2026 toggle.
- [ ] Events chapter (ELD, outreach) is parked until dates and consented photos are confirmed.
- [ ] 06 Learning: animated learning pathway.
- [ ] 07 Beyond: outreach story, impact figures, partner credit.
- [ ] 08 People: filterable wall (no ranking) and leaders through the years.
- [ ] 09 Partners: logo wall with year tags and role details.
- [ ] 10 Online: platform tabs, per-platform metrics, top posts.
- [ ] 11 Finale: closing lines, replay.
- **Deliverable:** a working site with placeholder content.

### Phase 4: Sharing, media and polish (≈ 3–4 days)
- [ ] Share card in both formats, Web Share API, download fallback, intent links.
- [ ] Link preview image and meta tags.
- [ ] Image optimisation script, run on the real photos.
- [ ] Analytics wrapper and events.
- [ ] Responsive pass at 360 / 390 / 768 / 1024 / 1440 widths.

### Phase 5: Testing (≈ 2–3 days)
- [ ] Playwright: every chapter renders, navigation works, the hash links work, the share card generates.
- [ ] axe accessibility scan per chapter; manual check with a screen reader (TalkBack and VoiceOver).
- [ ] Lighthouse with slow 4G throttling, checked against the budget in §11.
- [ ] Content check: every stat checked against its source by an ELI officer.
- [ ] Review with ELI leadership.
- **Deliverable:** release candidate.

### Phase 6: Launch
- [ ] Deploy to `eliunilag.com/wrapped-2026` (or merge into the main site's repo).
- [ ] Homepage banner / navigation entry.
- [ ] Social rollout: teaser → launch post → chapter snippets → share-card reposts.
- [ ] Two weeks after launch, review analytics against §12.

**Total development:** about 3–4 weeks part-time once content is ready.

---

## 14. Reusing it next year (ELI Wrapped 2027)

1. Copy `content/editions/2026.ts` to `2027.ts` and fill it in.
2. Add a `2027` entry to `content/history.ts` and update `allTimeStats`.
3. Add `app/wrapped-2027/page.tsx`, which is just one line passing the new edition.
4. Add the new photos under `media-src/2027/`, then run `npm run images`.
5. Optionally keep `/wrapped-2026` live as an archive.

No component code needs to change unless a new chapter type is wanted.

---

## 15. MVP vs later

| Launch (MVP) | Later |
| --- | --- |
| All 11 chapters | Personalised "your ELI year" for members |
| All time ↔ 2026 toggle | Quizzes |
| Event timeline + galleries | Video storytelling, audio narration |
| Share card (2 formats) | Member-submitted memories |
| Per-platform social recap | More advanced data visualisations |
| Reduced motion, keyboard and screen-reader support | Extra share-card designs |

---

## 16. Open questions

1. What hosting and framework does the current eliunilag.com use? This decides whether we merge into it or deploy separately.
2. Which analytics provider, if any, is already set up?
3. Who signs off on figures (verifier role) and on the final release?
4. Is there a launch date or event to aim for (e.g. an end-of-year dinner or the first week of January)?
5. Does ELI have archive photos and records from earlier years for "How we got here"?
6. **Social handle:** the brief uses **@eliunilag**, but the brand guidelines' social media page shows **_eliofficial**. Which handle is current on each platform?
7. **Nightly font licence:** only `Nightydemo.otf` was supplied. Who can buy or provide the licensed web font?
8. **Leadership titles:** the guidelines use *Chair* / *Vice Chair* (not President). Confirm the official 2026 titles for the people chapter.

## Scope and style (decided by the Chair, 21 Dec 2026)

- **Scope:** a 100-day wrap of the new exec's first session, October to December 2026.
  Not a year wrap and not a history of ELI.
- **Style:** Spotify Wrapped. One bold brand colour per screen, huge Space Grotesk
  type, short punchy lines, and something to tap on every screen.
  A Western "sheriff" theme was tried and dropped ("it's giving Halloween").
  The Chair's line "a new sheriff is in town" stays as copy only.
- **Story:** intro → 100 days title → the Chair and her pink tablers → we grew → then month by month:
  **October** (Independence Day, Day of the Girl Child, WCW: Obiamaka Agbazue, as a deck of ELi's own posts) →
  **November** (Let's Talk SIWES; WCW: Moyinoluwa Ajibola; Volunteer of the Month: Darasimi Obayemi) →
  **December** (ELiMAS, the ELi Pad Bank) → see you in 2027. Posts live in media-src/posts and are built by `npm run images`.
- **Analytics:** Vercel Web Analytics (`<Analytics />` in app/layout.tsx; custom events via lib/analytics.ts).

## Tap-through stories and sound (21 Dec 2026)

The Chair asked for an interactive session you tap through, not a long scroll, with one idea per screen, so no screen reads as bulky. Each month opens with its own "Welcome to …" screen.

**Files**

```
components/wrapped/
├── WrappedExperience.tsx   # builds the screen list, renders <Story>
└── story/
    ├── Story.tsx           # the player: tap zones, progress bars, mute, keyboard, URL hash
    ├── screens.tsx         # every screen, in order (buildScreens(edition))
    ├── progress.ts         # ScreenProgress: a 0→1 value per screen for entrance animations
    ├── Orbit.tsx           # the Chair + pink tablers orbit
    └── Gifts.tsx           # the ELiMAS presents
lib/instruments.ts          # guitar, talking drum, spanner… modelled sample by sample
lib/music.ts                # ELi's theme: the score, its layers and the mix per part
lib/sound.ts                # plays the music, plus synthesised sound effects (Web Audio API) + mute setting
```

**Order (26 screens):** start → "A new sheriff is in town" → team orbit → "We grew" → WhatsApp → Instagram → TikTok → *Let's review the months* → *Welcome to October* → Independence Day → WCW Obiamaka → Girl Child Day → *Welcome to November* → Let's Talk SIWES + flyer → who spoke + turnout → Volunteer of the Month → WCW Moyinoluwa → *Welcome to December* → WCW Aisha → ELiMAS → four presents → ELi Pad Bank → fill the jar → "that's just the first 100 days, ELi 4.0 is the government for the girls…" → "2027? … Be there, girlies." → "This is ELi" (confetti, watch again).

**No black (Chair, 22 Dec 2026).** Charcoal is for text and thin outlines only, never a background. There is no charcoal theme.

**How it works**

- Tap the right 70% of the screen (or →, Space, Enter) for the next screen; the left 30% (or ←) to go back. Taps on buttons, links and anything marked `data-interactive` (presents, faces, stickers, the big numbers) never change the screen.
- Progress bars at the top: one bar per part (intro, team, growth, October, November, December, end), filling as you go through that part's screens.
- No auto-advance: everyone reads at their own pace. A "Tap to continue" pill appears on the first screens and on interactive ones after a few idle seconds.
- The URL hash follows the screen (`#november-siwes`), so a link opens on that screen. Every screen view is sent to Vercel Analytics as `chapter_view`.
- On big screens the story sits in a phone-sized frame with arrow buttons either side.
- Screen readers hear each screen's label through a polite live region.

**Sound.** ELi's own theme (`lib/music.ts`): a highlife groove in F, 106 BPM, 16 bars, played by highlife guitars, bass, electric piano, talking drum and shekere, with an engineering workshop (spanners, hammer, ratchet) as the percussion. The tune opens on three rising notes, "E - L - i". The instruments are modelled in `lib/instruments.ts`, so there are no audio files and nothing to license.

- **It follows the story.** The music is six layers in time with each other, and `SCENES` sets how loud each is per part: guitar and workshop alone on the intro, drums and bass arrive with the Chair, everything for the growth numbers, only warm guitar and piano for the Pad Bank. A screen can override its part with `scene`.
- **Taps play the tune.** Each tap forward is the next note of the theme. A talking drum calls in each month, a ratchet and spanner land the numbers, and celebrations play E - L - i.
- **It never freezes a phone.** Layers are prepared in slices of a few milliseconds while the first screen shows, guitar first, and each joins in time when ready.
- **A real track can replace it.** Set `music` in the edition file (file, credit, link). It plays behind the whole story, the credit shows on the last page, taps become a light knock so they don't clash, and our own theme is the fallback if the file fails to load. Only use tracks with the owner's permission.
- It starts on the first tap (browser rule), pauses when the visitor leaves, and follows the speaker button (`localStorage` key `eli-wrapped-muted`).

**Adding or reordering a screen:** edit the list at the bottom of `story/screens.tsx`. Each entry has an `id` (for the URL), a `part` (which progress bar), a `theme` (one brand colour) and a `render` function.
