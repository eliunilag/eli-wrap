import Link from "next/link";

// Development landing page only. On the real ELI website this route belongs
// to the main site; the experience lives at /wrapped-2026.
export default function Home() {
  return (
    <main className="theme-yellow grid min-h-dvh place-items-center p-8">
      <div className="eli-card bg-white p-8 text-eli-charcoal">
        <img src="/wrapped/branding/logo/horizontal.svg" alt="Engineering Ladies Initiative" width={260} />
        <p className="mt-6">Development preview</p>
        <Link href="/wrapped-2026/" className="headline mt-2 block underline decoration-eli-pink">
          ELI Wrapped: 100 Days →
        </Link>
      </div>
    </main>
  );
}
