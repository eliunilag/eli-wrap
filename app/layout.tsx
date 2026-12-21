import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Rye, Space_Grotesk } from "next/font/google";
import "./globals.css";

// Space Grotesk: brand body + headline face (open licence).
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

// Rye: Western poster face for the 2026 "new sheriff in town" theme (headlines only, open licence).
const rye = Rye({ subsets: ["latin"], weight: "400", variable: "--font-western", display: "swap" });

// Nightly: brand display face.
// ⚠ This is the DEMO file supplied with the brand guidelines. Replace it with a
// licensed Nightly web font (WOFF2) before public launch. See docs/ARCHITECTURE.md §9.
const nightly = localFont({
  src: "./fonts/Nightydemo.otf",
  variable: "--font-nightly",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://eliunilag.com"),
  title: "ELI Wrapped",
  description: "Engineering Ladies Initiative, University of Lagos.",
  icons: { icon: "/wrapped/branding/logo/stamp-pink.svg" },
};

export const viewport: Viewport = {
  themeColor: "#de3054",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${spaceGrotesk.variable} ${nightly.variable} ${rye.variable}`}>
      <body>{children}</body>
    </html>
  );
}
