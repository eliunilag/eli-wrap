/**
 * Marks unverified content. The strict production build (`npm run build`)
 * refuses to ship while any placeholder remains, so this badge can never go live.
 */
export function PlaceholderBadge({ className = "", label = "Placeholder" }: { className?: string; label?: string }) {
  return (
    <span
      className={`inline-block rotate-3 rounded-md border-2 border-eli-charcoal bg-eli-yellow px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold leading-none tracking-wide text-eli-charcoal ${className}`}
      title="Unverified: replace with ELI's records before launch"
    >
      {label}
    </span>
  );
}
