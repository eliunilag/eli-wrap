import type { Stat } from "./schema";

/** A figure we know we need but don't have yet. Shows a PLACEHOLDER badge and blocks the strict build. */
export function pending(id: string, label: string, extra: Partial<Stat> = {}): Stat {
  return { id, label, value: null, status: "placeholder", ...extra };
}

export function isPlaceholder(stat: Stat) {
  return stat.status === "placeholder" || stat.value === null;
}

export function formatStat(stat: Stat) {
  if (stat.value === null) return "XX";
  return `${stat.prefix ?? ""}${stat.value.toLocaleString("en-NG")}${stat.suffix ?? ""}`;
}
