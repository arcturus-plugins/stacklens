// Turning collected signals into a scan result: header lookup and the per-
// hostname accumulation that lets evidence from one page count on the next.
import type { Detection } from "@/engine";
import { HEADER_TTL, HOSTNAME_CACHE_LIMIT, HOSTNAME_TTL, headerCache, hostnameCache, isSameOrigin, setBounded } from "./state";

export function getHeaders(tabId: number, url: string): Record<string, string[]> {
  const entry = headerCache.get(tabId);
  if (!entry) return {};
  if (Date.now() - entry.at >= HEADER_TTL || !isSameOrigin(entry.url, url)) return {};
  return entry.headers;
}

/**
 * 24 h accumulation per hostname: a signal seen on an earlier page of the same
 * site still counts on this one. Higher confidence wins; on a tie, the longer
 * version string (a truncated one is the worse answer).
 *
 * Origins are unioned and `embedded` survives only if both sides agree: a page
 * that proves the technology itself must be able to clear the badge an earlier
 * page set. Merging on confidence alone used to leave a stale `embedded: true`
 * in place.
 */
export function mergeHostnameDetections(hostname: string, current: Detection[]): Detection[] {
  const cached = hostnameCache.get(hostname);
  const previous = cached && Date.now() - cached.at < HOSTNAME_TTL ? cached.detections : [];
  const byName = new Map<string, Detection>();

  for (const detection of [...previous, ...current]) {
    const existing = byName.get(detection.name);

    if (!existing) {
      byName.set(detection.name, detection);
      continue;
    }

    const better = detection.confidence > existing.confidence || (detection.confidence === existing.confidence && detection.version.length > existing.version.length);
    const winner = better ? detection : existing;

    byName.set(detection.name, {
      ...winner,
      origins: [...new Set([...(existing.origins ?? []), ...(detection.origins ?? [])])],
      embedded: existing.embedded === true && detection.embedded === true,
    });
  }

  const detections = [...byName.values()];
  setBounded(hostnameCache, hostname, { detections, at: Date.now() }, HOSTNAME_CACHE_LIMIT);
  return detections;
}
