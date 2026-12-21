import type { NextConfig } from "next";

/**
 * Static export: the site builds to plain HTML/CSS/JS in `out/`, so it can be
 * hosted anywhere or merged into the main ELI website later.
 * Images are pre-optimised by `npm run images` (scripts/optimize-images.ts),
 * so Next's runtime image optimiser is not needed.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
