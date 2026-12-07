// Upstream research helpers for the weekly rule-discovery pass.
// Development only: nothing under src/ imports this file, so none of it ships.
//
// Every call goes to a public, key-less endpoint (npm registry, npm downloads,
// jsDelivr). Responses are cached under .tmp/rules-cache for a day so a re-run
// during review does not hammer the same URLs; `--refresh` bypasses the cache.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { errorText, isObject, isString } from "./json.ts";

const CACHE_DIR = join(process.cwd(), ".tmp", "rules-cache");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const USER_AGENT = "stacklens-rules-discovery (+https://github.com/arcturus-plugins/stacklens)";

let cacheEnabled = true;

export function disableCache(): void {
  cacheEnabled = false;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cachePath(url: string): string {
  return join(CACHE_DIR, `${createHash("sha1").update(url).digest("hex")}.json`);
}

/** JSON GET with a timeout, one retry and an optional day-long disk cache. */
export async function getJson<T>(url: string, timeoutMs = 20000): Promise<T> {
  const file = cachePath(url);
  if (cacheEnabled) {
    try {
      const cached = JSON.parse(readFileSync(file, "utf8")) as { at: number; body: unknown };
      if (Date.now() - cached.at < CACHE_TTL_MS) return cached.body as T;
    } catch {
      // No usable cache entry; fall through to the network.
    }
  }

  let lastError = "";
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: "application/json", "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status === 404) throw new Error("HTTP 404");
      // The registry throttles bursts; back off instead of losing the query.
      if (response.status === 429 || response.status === 503) {
        lastError = `HTTP ${response.status}`;
        await sleep(1500 * (attempt + 1));
        continue;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body: unknown = await response.json();
      if (cacheEnabled) {
        mkdirSync(CACHE_DIR, { recursive: true });
        writeFileSync(file, JSON.stringify({ at: Date.now(), body }));
      }
      return body as T;
    } catch (error) {
      lastError = errorText(error);
      if (lastError === "HTTP 404") break;
      await sleep(500 * (attempt + 1));
    }
  }
  throw new Error(`${url}: ${lastError}`);
}

/** Run `worker` over `items` with at most `limit` in flight, keeping input order. */
export async function mapLimit<T, R>(items: readonly T[], limit: number, worker: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array<R>(items.length);
  let cursor = 0;
  const lanes = Math.max(1, Math.min(limit, items.length));

  await Promise.all(
    Array.from({ length: lanes }, async () => {
      for (;;) {
        const index = cursor;
        cursor += 1;
        if (index >= items.length) return;
        const item = items[index];
        if (item === undefined) continue;
        results[index] = await worker(item, index);
      }
    }),
  );

  return results;
}

export interface NpmSearchHit {
  name: string;
  version: string;
  description: string;
  keywords: string[];
  /** ISO publish date of the searched version. */
  date: string;
  links: Record<string, string>;
}

/** One page of the registry's free-text search, already flattened. */
export async function searchNpm(text: string, size: number): Promise<NpmSearchHit[]> {
  const url = `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(text)}&size=${size}`;
  const body = await getJson<{ objects?: unknown[] }>(url);
  const hits: NpmSearchHit[] = [];

  for (const object of Array.isArray(body.objects) ? body.objects : []) {
    const entry = isObject(object) ? object : {};
    const pkg = isObject(entry.package) ? entry.package : {};
    if (!isString(pkg.name) || !isString(pkg.version)) continue;
    const links = isObject(pkg.links) ? pkg.links : {};
    const keywords = Array.isArray(pkg.keywords) ? pkg.keywords.filter(isString) : [];
    hits.push({
      name: pkg.name,
      version: pkg.version,
      description: isString(pkg.description) ? pkg.description : "",
      keywords,
      date: isString(pkg.date) ? pkg.date : "",
      links: Object.fromEntries(Object.entries(links).filter((pair): pair is [string, string] => isString(pair[1]))),
    });
  }

  return hits;
}

export interface NpmManifest {
  name: string;
  version: string;
  license: string;
  homepage: string;
  repository: string;
  description: string;
  deprecated: string;
  keywords: string[];
}

function licenceText(value: unknown): string {
  if (isString(value)) return value;
  if (isObject(value) && isString(value.type)) return value.type;
  return "";
}

function repoText(value: unknown): string {
  if (isString(value)) return value;
  if (isObject(value) && isString(value.url)) return value.url.replace(/^git\+/, "").replace(/\.git$/, "");
  return "";
}

/** The `latest` manifest of one package, or null when the registry has no such package. */
export async function npmManifest(name: string): Promise<NpmManifest | null> {
  try {
    const body = await getJson<Record<string, unknown>>(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`);
    return {
      name: isString(body.name) ? body.name : name,
      version: isString(body.version) ? body.version : "",
      license: licenceText(body.license),
      homepage: isString(body.homepage) ? body.homepage : "",
      repository: repoText(body.repository),
      description: isString(body.description) ? body.description : "",
      deprecated: isString(body.deprecated) ? body.deprecated : "",
      keywords: Array.isArray(body.keywords) ? body.keywords.filter(isString) : [],
    };
  } catch {
    return null;
  }
}

/** Weekly download counts; the point endpoint accepts comma-separated names. */
export async function weeklyDownloads(names: readonly string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  const plain = names.filter((name) => !name.startsWith("@"));
  const scoped = names.filter((name) => name.startsWith("@"));

  for (let start = 0; start < plain.length; start += 64) {
    const chunk = plain.slice(start, start + 64);
    if (!chunk.length) continue;
    const url = `https://api.npmjs.org/downloads/point/last-week/${chunk.map((name) => encodeURIComponent(name)).join(",")}`;
    try {
      const body = await getJson<Record<string, unknown>>(url);
      for (const [name, value] of Object.entries(body)) {
        const entry = isObject(value) ? value : {};
        if (typeof entry.downloads === "number") counts.set(name, entry.downloads);
      }
    } catch {
      // A failed chunk only costs us the packages in it.
    }
  }

  await mapLimit(scoped, 8, async (name) => {
    try {
      const body = await getJson<{ downloads?: number }>(`https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(name)}`);
      if (typeof body.downloads === "number") counts.set(name, body.downloads);
    } catch {
      // Same as above: skip the package rather than fail the run.
    }
  });

  return counts;
}

export interface CdnFile {
  name: string;
  size: number;
}

/** Every file jsDelivr serves for one exact package version. */
export async function jsdelivrFiles(name: string, version: string): Promise<CdnFile[]> {
  const url = `https://data.jsdelivr.com/v1/packages/npm/${name}@${version}?structure=flat`;
  try {
    const body = await getJson<{ files?: unknown[] }>(url);
    const files: CdnFile[] = [];
    for (const item of Array.isArray(body.files) ? body.files : []) {
      const file = isObject(item) ? item : {};
      if (!isString(file.name)) continue;
      files.push({ name: file.name, size: typeof file.size === "number" ? file.size : 0 });
    }
    return files;
  } catch {
    return [];
  }
}

export interface CdnRank {
  name: string;
  hits: number;
}

/**
 * The packages jsDelivr actually served most often this month. This is the only
 * signal here that says "a real page loaded this", not just "someone installed it".
 */
export async function jsdelivrTopPackages(): Promise<CdnRank[]> {
  const body = await getJson<unknown[]>("https://data.jsdelivr.com/v1/stats/packages?type=npm&period=month");
  const ranks: CdnRank[] = [];
  for (const item of Array.isArray(body) ? body : []) {
    const entry = isObject(item) ? item : {};
    if (!isString(entry.name) || typeof entry.hits !== "number") continue;
    ranks.push({ name: entry.name, hits: entry.hits });
  }
  return ranks;
}

/** Monthly CDN hits for one package, or null when jsDelivr has no record of it. */
export async function jsdelivrHits(name: string): Promise<number | null> {
  try {
    const body = await getJson<{ hits?: { total?: number } }>(`https://data.jsdelivr.com/v1/stats/packages/npm/${name}`, 12000);
    return typeof body.hits?.total === "number" ? body.hits.total : 0;
  } catch {
    return null;
  }
}
