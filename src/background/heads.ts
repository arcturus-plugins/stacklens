// External asset heads: the first 4 KB of each stylesheet and script, read in
// the service worker instead of the inspected page.
//
// Fetching from the page puts a CORS-bound request on the site's origin: a CDN
// that answers `Access-Control-Allow-Origin: *` blocks a credentialed read, and
// the failure surfaces as a red error in the page console. The worker holds
// host permissions, fetches without credentials, and any failure stays silent
// here — the scan continues without that banner rather than alarming the user.
//
// Heads are cached per URL across tabs, the same way full script bodies are.
import { HEAD_CACHE_LIMIT, headCache, setBounded } from "./state";

export interface AssetHeads {
  style: string[];
  script: string[];
}

/** Six in flight: enough to hide latency, few enough to stay a polite client. */
const CONCURRENCY = 6;
const FETCH_BUDGET_MS = 5000;
const PER_FETCH_MS = 3000;
const HEAD_CHARS = 4096;
const MAX_STYLES = 14;
const MAX_SCRIPTS = 18;

/** Read at most `limit` characters; the reader is cancelled past the cap. */
async function readCapped(response: Response, limit: number): Promise<string> {
  if (!response.body) return "";

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";

  try {
    while (text.length < limit) {
      const { done, value } = await reader.read();
      if (done) break;

      text += decoder.decode(value, { stream: true });
    }
  } finally {
    void reader.cancel().catch(() => {});
  }

  return text.slice(0, limit);
}

async function readHead(url: string, deadline: number): Promise<string> {
  const cached = headCache.get(url);
  if (cached !== undefined) return cached;

  const remaining = Math.max(0, deadline - Date.now());
  if (remaining <= 0) return "";

  try {
    const response = await fetch(url, {
      credentials: "omit",
      signal: AbortSignal.timeout(Math.min(PER_FETCH_MS, remaining)),
    });
    if (!response.ok) return "";

    const body = await readCapped(response, HEAD_CHARS);
    if (body) setBounded(headCache, url, body, HEAD_CACHE_LIMIT);
    return body;
  } catch {
    return "";
  }
}

async function readList(urls: string[], max: number, deadline: number): Promise<string[]> {
  const unique = [...new Set(urls)].filter((url) => /^https?:/i.test(url)).slice(0, max);
  const heads = new Array<string>(unique.length).fill("");
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < unique.length && Date.now() < deadline) {
      const index = cursor;
      cursor += 1;
      const url = unique[index];
      if (url) heads[index] = await readHead(url, deadline);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, unique.length) }, worker));
  return heads.filter((head): head is string => Boolean(head));
}

export async function fetchHeads(request: { styles: string[]; scripts: string[] }): Promise<AssetHeads> {
  const deadline = Date.now() + FETCH_BUDGET_MS;
  const [style, script] = await Promise.all([
    readList(request.styles, MAX_STYLES, deadline),
    readList(request.scripts, MAX_SCRIPTS, deadline),
  ]);

  return { style, script };
}
