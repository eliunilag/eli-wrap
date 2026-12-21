# ELI Wrapped

An interactive year-in-review for the **Engineering Ladies Initiative, University of Lagos**.
The live route is `/wrapped-2026`.

- Plan and decisions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- What the ELI team must supply: [docs/CONTENT-COLLECTION.md](docs/CONTENT-COLLECTION.md)

## Run it

```powershell
npm install
npm run dev          # http://localhost:3000/wrapped-2026/
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run check` | Lists every unverified figure, partner, photo and open brand question |
| `npm run build` | Production build. **Fails while anything is unverified**, so placeholders can't go live. |
| `npm run build:preview` | Builds anyway, for internal review. Output in `out/`. |
| `npm run images` | Optimises photos from `media-src/` into `public/wrapped/` (AVIF + WebP, EXIF/GPS stripped) |
| `npm run typecheck` | TypeScript check |

## Where things live

| Folder | Contents |
| --- | --- |
| `content/` | **All text, figures and media references.** Edit this, not the components. |
| `content/editions/2026.ts` | This year's Wrapped |
| `content/history.ts` | ELI's history, plus all-time figures |
| `components/wrapped/chapters/` | The 11 chapters |
| `components/wrapped/primitives/` | Reveal, CountUp, BigStatement, PhotoSlot, brand shapes |
| `lib/chapters.ts` | Chapter order and colour themes, the single source for navigation |
| `public/wrapped/branding/` | Official ELI logos, illustrations and icons (from the Brand Guidelines) |
| `media-src/` | Original photos from Google Drive. **Never committed.** |

## Adding real content

1. Fill in a figure in `content/editions/2026.ts` and set `status: "verified"` with a `source`.
2. Photos: put originals in `media-src/2026/events/<event-id>/`, run `npm run images`, then reference them as
   `{ src: "/wrapped/2026/events/<event-id>/<name>", alt: "...", consent: "cleared" }`.
3. Run `npm run check` until it reports nothing.

## Brand

Colours, fonts and logo rules come from the *ELI Brand Guidelines* (see ARCHITECTURE §9).
⚠ `app/fonts/Nightydemo.otf` is the **demo** Nightly font. It has no digits or full stops and is probably
not licensed for web use. Replace it with a licensed WOFF2 before launch.
