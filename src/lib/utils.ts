import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?";
}

const TINTS = ["#F2C14E", "#8FD6B4", "#F4A6B0", "#B9C8F5", "#F6C9A0", "#D8C3F2"];
/** Stable avatar colour for a person. */
export function tint(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
}

export function formatDate(d: Date | null | undefined) {
  if (!d) return "Not set";
  return new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", timeZone: "UTC" }).format(d);
}

export function daysUntil(d: Date | null | undefined) {
  if (!d) return null;
  const ms = d.getTime() - Date.now();
  return Math.ceil(ms / 86_400_000);
}
