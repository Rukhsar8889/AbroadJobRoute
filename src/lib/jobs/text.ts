import { createHash } from "crypto";

export function normalizeWhitespace(value: string) {
  return value.replace(/\r/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function normalizeTitle(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#. ]/g, " ").replace(/\s+/g, " ").trim();
}

export function contentHash(...parts: Array<string | undefined>) {
  return createHash("sha256").update(parts.filter(Boolean).join("|").toLowerCase()).digest("hex");
}

export function toLines(text: string) {
  return text.split("\n").map((line) => line.trim()).filter(Boolean);
}

export function findExcerpt(text: string, pattern: RegExp, radius = 120) {
  const match = pattern.exec(text);
  if (!match) return undefined;
  const start = Math.max(0, match.index - radius);
  const end = Math.min(text.length, match.index + match[0].length + radius);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).replace(/\s+/g, " ").trim()}${end < text.length ? "…" : ""}`;
}

export function hostnameOf(url: string | undefined | null) {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}
