/**
 * media-src/<path>/<name>.(jpg|jpeg|png|heic|webp)
 *   → public/wrapped/<path>/<name>-{640,1280,1920}.{avif,webp}
 *
 * media-src/team/* are portraits: square face-aware crops at 320/640 instead.
 *
 * Strips EXIF (including phone GPS location) and auto-rotates.
 * Then reference the photo in content as src: "/wrapped/<path>/<name>".
 *
 *   npm run images
 */
import { mkdir, readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve("media-src");
const OUT = path.resolve("public/wrapped");
const WIDTHS = [640, 1280, 1920];
const EXT = /\.(jpe?g|png|webp|heic|tiff?)$/i;

async function* walk(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (EXT.test(entry.name)) yield full;
  }
}

async function newer(src: string, out: string) {
  try {
    return (await stat(src)).mtimeMs > (await stat(out)).mtimeMs;
  } catch {
    return true;
  }
}

/** Per-photo crop overrides where the automatic crop misses the face. x, y = face centre (0–1). */
const portraitFocus: Record<string, { x: number; y: number; size: number }> = JSON.parse(
  await readFile(path.resolve("scripts/portrait-focus.json"), "utf8").catch(() => "{}"),
);

let count = 0;
for await (const file of walk(SRC)) {
  const rel = path.relative(SRC, file);
  const base = path.join(OUT, path.dirname(rel), path.parse(rel).name.toLowerCase().replace(/\s+/g, "-"));
  await mkdir(path.dirname(base), { recursive: true });
  // Team portraits: square, cropped around the face/subject ("attention"), 320 and 640 px.
  if (rel.split(path.sep)[0] === "team") {
    for (const w of [320, 640]) {
      const webp = `${base}-${w}.webp`;
      if (!(await newer(file, webp))) continue;
      const f = portraitFocus[path.parse(rel).name];
      let img = sharp(file).rotate();
      if (f) {
        // Manual crop: a square of `size` (fraction of the short side) centred on (x, y).
        const { width = 0, height = 0 } = await sharp(file).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info);
        const side = Math.round(Math.min(width, height) * f.size);
        const left = Math.max(0, Math.min(width - side, Math.round(width * f.x - side / 2)));
        const top = Math.max(0, Math.min(height - side, Math.round(height * f.y - side / 2)));
        img = sharp(await img.toBuffer()).extract({ left, top, width: side, height: side }).resize(w, w);
      } else {
        img = img.resize(w, w, { fit: "cover", position: sharp.strategy.attention });
      }
      await img.clone().webp({ quality: 78 }).toFile(webp);
      await img.clone().avif({ quality: 55 }).toFile(`${base}-${w}.avif`);
    }
    count++;
    console.log("✔", rel, "(portrait)");
    continue;
  }
  for (const w of WIDTHS) {
    const avif = `${base}-${w}.avif`;
    if (!(await newer(file, avif))) continue;
    const img = sharp(file).rotate().resize({ width: w, withoutEnlargement: true }); // .rotate() applies EXIF orientation; metadata is not copied
    await img.clone().avif({ quality: 55 }).toFile(avif);
    await img.clone().webp({ quality: 75 }).toFile(`${base}-${w}.webp`);
  }
  count++;
  console.log("✔", rel);
}
console.log(count ? `\nOptimised ${count} photo(s) into public/wrapped/` : "No photos found in media-src/.");
