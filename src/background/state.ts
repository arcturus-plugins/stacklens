// Service-worker state: one entry per tab, plus a 24 h per-hostname detection
// cache. Nothing here is persisted — a worker restart only means the next scan
// starts cold. Every cache is bounded because a service worker can live for
// hours and these used to grow without a ceiling.
import type { Detection, ScanResult } from "@/engine";

export interface HeaderEntry {
  url: string;
  headers: Record<string, string[]>;
  at: number;
}

export interface NetworkEntry {
  scripts: Set<string>;
  xhr: Set<string>;
}

export interface CachedResult {
  url: string;
  result: ScanResult;
  at: number;
}

export const HEADER_TTL = 10 * 60 * 1000;
export const RESULT_TTL = 30 * 1000;
export const HOSTNAME_TTL = 24 * 60 * 60 * 1000;
export const RESCAN_DELAY = 5000;

export const MAX_SCRIPTS = 50;
// Only the `scripts` and `scriptText` rules read bodies, and the page side
// already has the first 4 KB of every script for banner matching. Fetching
// 300 KB per URL turned a scan into a download without finding anything extra.
export const MAX_SCRIPT_CHARS = 64_000;
export const MAX_TOTAL_SCRIPT_CHARS = 800_000;

// A single-page app can stay alive for hours, so the per-tab request sets need
// their own ceiling — they are only cleared on navigation.
export const MAX_TRACKED_URLS = 200;

export const SCRIPT_CACHE_LIMIT = 80;
export const HEAD_CACHE_LIMIT = 80;
export const HOSTNAME_CACHE_LIMIT = 300;
export const RESULT_CACHE_LIMIT = 30;

export const headerCache = new Map<number, HeaderEntry>();
export const networkCache = new Map<number, NetworkEntry>();
export const scriptCache = new Map<string, string>();
export const headCache = new Map<string, string>();
export const resultCache = new Map<number, CachedResult>();
export const hostnameCache = new Map<string, { detections: Detection[]; at: number }>();
export const rescanTimers = new Map<number, ReturnType<typeof setTimeout>>();
export const lastBadgeCount = new Map<number, number>();

/** Drop everything tied to a closed tab. Rescan timers are cleared by the caller. */
export function forgetTab(tabId: number) {
  headerCache.delete(tabId);
  networkCache.delete(tabId);
  resultCache.delete(tabId);
  lastBadgeCount.delete(tabId);
}

/** Insert with recency ordering and evict the oldest entry past the limit. */
export function setBounded<K, V>(map: Map<K, V>, key: K, value: V, limit: number) {
  if (map.has(key)) map.delete(key);
  map.set(key, value);

  while (map.size > limit) {
    const oldest = map.keys().next().value as K | undefined;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

export function isSameOrigin(a: string, b: string) {
  try {
    return new URL(a).origin === new URL(b).origin;
  } catch {
    return false;
  }
}

export function safeHostname(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
