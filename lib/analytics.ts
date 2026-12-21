/**
 * Analytics wrapper. A no-op until ELI chooses a provider
 * (Vercel Web Analytics, Plausible, Umami or GA4); then wire it up here only.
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
  // Provider call goes here, e.g. window.plausible?.(event, { props })
}

/** Fire an event only once per page visit (e.g. chapter_view). */
export function trackOnce(event: EventName, props: Record<string, string> = {}) {
  const key = event + JSON.stringify(props);
  if (seen.has(key)) return;
  seen.add(key);
  track(event, props);
}
