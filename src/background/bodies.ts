// External script bodies. Bodies are cached per URL across tabs, so a second
// scan of the same site costs nothing; the budgets stop a heavy page from
// turning a scan into a download.
//
// Each body keeps the URL it came from: the engine uses that to tell the page's
// own bundle from a widget loaded off somebody else's CDN.
import { MAX_SCRIPT_CHARS, MAX_SCRIPTS, MAX_TOTAL_SCRIPT_CHARS, networkCache, SCRIPT_CACHE_LIMIT, scriptCache, setBounded } from "./state";

export interface ScriptBody {
  url: string;
  body: string;
}

/** Six in flight: enough to hide latency, few enough to stay a polite client. */
const CONCURRENCY = 6;

/**
 * Wall-clock ceiling for the whole fetch phase. Six workers with a 3 s per-request
 * timeout used to mean 50 dead URLs could hold a scan for 27 s; the page side
 * already caps asset heads at 5 s, so bodies stop taking new URLs at the same point.
 */
const FETCH_BUDGET_MS = 5000;
const PER_FETCH_MS = 3000;

/**
 * Read at most `limit` characters from a response.
 *
 * `await response.text()` downloads the whole file before the cap applies, which
 * on a 5 MB bundle is 5 MB of network for the 64 KB anyone reads. The reader is
 * cancelled as soon as the budget is reached, which aborts the transfer.
 */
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

export async function fetchScripts(tabId: number, pageScripts: string[]): Promise<ScriptBody[]> {
  const network = networkCache.get(tabId);
  const urls = [...new Set([...pageScripts, ...(network?.scripts ?? [])])].slice(0, MAX_SCRIPTS);
  if (!urls.length) return [];

  const bodies: ScriptBody[] = [];
  const deadline = Date.now() + FETCH_BUDGET_MS;
  let spent = 0;
  // Bytes promised to workers that are still fetching. Without it, six workers
  // could each pass the `spent` check and finish with a full 64 KB slice, keeping
  // up to 6 × 64 KB more than the budget allows.
  let reserved = 0;
  let cursor = 0;

  async function take(url: string): Promise<void> {
    const remaining = Math.max(0, deadline - Date.now());
    const grant = Math.min(MAX_SCRIPT_CHARS, MAX_TOTAL_SCRIPT_CHARS - spent - reserved);
    if (remaining === 0 || grant <= 0) return;

    reserved += grant;

    try {
      let body = scriptCache.get(url);

      if (body === undefined) {
        const timeout = Math.min(PER_FETCH_MS, remaining);
        if (timeout <= 0) return;

        try {
          const response = await fetch(url, {
            credentials: "omit",
            signal: AbortSignal.timeout(timeout),
          });
          if (!response.ok) return;

          body = await readCapped(response, MAX_SCRIPT_CHARS);
          setBounded(scriptCache, url, body, SCRIPT_CACHE_LIMIT);
        } catch {
          return;
        }
      }

      const allowed = Math.min(body.length, grant);
      if (allowed <= 0) return;

      spent += allowed;
      bodies.push({ url, body: body.slice(0, allowed) });
    } finally {
      reserved -= grant;
    }
  }

  async function worker(): Promise<void> {
    while (cursor < urls.length && Date.now() < deadline) {
      const url = urls[cursor];
      cursor += 1;
      if (url) await take(url);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, urls.length) }, worker));

  return bodies;
}
