import type { Metadata } from "next";
import { WrappedExperience } from "@/components/wrapped/WrappedExperience";
import { edition2026 } from "@/content/editions/2026";
import { brand } from "@/content/brand";

const description = `${edition2026.tagline} ${brand.name}, ${brand.university}.`;

export const metadata: Metadata = {
  title: `${edition2026.title} · ${brand.name}`,
  description,
  openGraph: {
    title: edition2026.title,
    description,
    url: "/wrapped-2026/",
    siteName: brand.name,
    type: "website",
    // TODO(phase 4): add app/wrapped-2026/opengraph-image.png (1200×630)
  },
  twitter: { card: "summary_large_image", title: edition2026.title, description },
};

export default function Wrapped2026Page() {
  return <WrappedExperience edition={edition2026} />;
}
