/**
 * Content gate. Lists everything that is still unverified.
 *   npm run check            → report only
 *   npm run build            → runs with --strict: fails if anything is unverified,
 *                               so placeholder figures, unconfirmed partners or
 *                               photos without consent can never be published.
 *   npm run build:preview    → builds anyway (for internal review only)
 *
 * Vercel runs `npm run build:preview` (see vercel.json): the site went live on
 * 21 Dec 2026 at the Chair's team's request before every item was verified.
 * The build log still lists what is unverified. To make production strict again,
 * set "buildCommand" in vercel.json back to "npm run build".
 */
import { edition2026 } from "../content/editions/2026";
import { brand } from "../content/brand";
import type { Photo, Stat } from "../content/schema";
import { isPlaceholder } from "../content/helpers";

const isVercelPreview = process.env.VERCEL_ENV === "preview";
const strict = process.argv.includes("--strict") && !isVercelPreview;
if (isVercelPreview) console.log("Vercel preview deployment: reporting only, not blocking.\n");
const problems: string[] = [];
const add = (where: string, what: string) => problems.push(`${where}: ${what}`);

const stat = (where: string, s: Stat) => {
  if (isPlaceholder(s)) add(where, `figure "${s.label}" (${s.id}) is ${s.value === null ? "missing" : "unverified"}`);
  else if (!s.source) add(where, `figure "${s.label}" (${s.id}) has no source`);
};
const photo = (where: string, p: Photo) => {
  if (!p.src) add(where, `photo slot "${p.alt}" has no image`);
  if (!p.alt.trim()) add(where, "photo has no alt text");
  if (p.consent !== "cleared") add(where, `photo "${p.alt}" consent is ${p.consent}`);
};

const e = edition2026;
e.stats.forEach((s) => stat("Numbers", s));
e.events.forEach((ev) => {
  if (!ev.confirmed) add("Events", `"${ev.name}" not confirmed`);
  if (!ev.date) add("Events", `"${ev.name}" has no date`);
  ev.stats?.forEach((s) => stat(`Events/${ev.id}`, s));
  ev.photos.forEach((p) => photo(`Events/${ev.id}`, p));
});
e.people.forEach((p) => {
  if (/to come/i.test(p.name) || /to come/i.test(p.role)) add("People", `"${p.role}" entry is a placeholder`);
});
e.partners.forEach((p) => !p.confirmed && add("Partners", `"${p.name}" not confirmed`));

[e.team.chair, ...e.team.tablers].forEach((p) => {
  if (/to come/i.test(p.name) || /to come/i.test(p.role)) add("Team", `"${p.role}" entry is a placeholder`);
  if (p.photo) photo("Team", p.photo);
});

// Open brand questions (docs/ARCHITECTURE.md §16)
if (brand.handle === "@eliunilag") add("Brand", "social handle not confirmed (@eliunilag vs _eliofficial). Remove this check once confirmed");
add("Brand", "Nightly is the demo font file. Replace with a licensed web font, then remove this check");

if (problems.length === 0) {
  console.log("✔ Content check passed: everything is verified.");
} else {
  console.log(`${strict ? "✖" : "⚠"} ${problems.length} unverified content item(s):\n`);
  for (const p of problems) console.log("  - " + p);
  console.log(
    strict
      ? "\nProduction build blocked. Fill in docs/CONTENT-COLLECTION.md, update content/, or use `npm run build:preview` for internal review."
      : "\nPreview only: these will block `npm run build`.",
  );
  if (strict) process.exit(1);
}
