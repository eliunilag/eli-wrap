import type { Photo } from "@/content/schema";
import { ImageIcon } from "lucide-react";

/**
 * Renders an optimised photo (<picture> with AVIF + WebP from scripts/optimize-images.ts),
 * or a clearly labelled empty slot until real ELI photos are added.
 */
export function PhotoSlot({ photo, className = "", sizes = "(min-width: 1024px) 33vw, 100vw" }: { photo: Photo; className?: string; sizes?: string }) {
  if (!photo.src) {
    return (
      <div
        className={`eli-card flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-white/90 p-4 text-center text-sm text-eli-charcoal ${className}`}
        role="img"
        aria-label={`Photo to come: ${photo.alt}`}
      >
        <ImageIcon className="size-7 opacity-50" aria-hidden />
        <span className="font-medium">{photo.alt}</span>
        <span className="text-xs opacity-60">Real ELI photo to come</span>
      </div>
    );
  }
  const srcset = (ext: string) => [640, 1280, 1920].map((w) => `${photo.src}-${w}.${ext} ${w}w`).join(", ");
  return (
    <figure className={className}>
      <picture>
        <source type="image/avif" srcSet={srcset("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={srcset("webp")} sizes={sizes} />
        <img
          src={`${photo.src}-1280.webp`}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="eli-card aspect-[4/3] w-full object-cover"
        />
      </picture>
      {photo.caption && <figcaption className="mt-2 text-sm">{photo.caption}</figcaption>}
    </figure>
  );
}
