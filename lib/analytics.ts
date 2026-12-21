import { track as vercelTrack } from "@vercel/analytics";

/**
 * Analytics wrapper, backed by Vercel Web Analytics (<Analytics /> in app/layout.tsx).
 * Custom events only show in the dashboard on plans that include them; page views always do.
 * Events are listed in docs/ARCHITECTURE.md §12.
 */
type EventName =
  | "chapter_view"
  | "finale_reached"
  | "toggle_numbers"
  | "event_open"
  | "unwrap_untie"
  | "unwrap_open"
  | "gear_found"
  | "secret_word"
  | "surprise";

const seen = new Set<string>();

export function track(event: EventName, props: Record<string, string> = {}) {
  if (process.env.NODE_ENV !== "production") {
    console.debug("[analytics]", event, props);
  }
  vercelTrack(event, props);
}

/** Fire an event only once per page visit (e.g. chapter_view). */
export function trackOnce(event: EventName, props: Record<string, string> = {}) {
  const key = event + JSON.stringify(props);
  if (seen.has(key)) return;
  seen.add(key);
  track(event, props);
}
