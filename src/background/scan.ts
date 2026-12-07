// One scan: inject the collectors, fetch what only the worker can fetch, hand
// the signals to the engine, merge into the hostname accumulation, update the
// badge, and decide whether a second pass is worth it.
import { analyze, collectChains, collectDomAttributes, collectDomProperties, collectDomText, collectSelectors, loadDatabase, type ScanError, type ScanResult } from "@/engine";
import { call, evaluateInTab } from "@/platform/extension";
import { collectAssetHeads, collectDomMatches, collectMainWorld, collectPageSignals, type RawPageSignals } from "@/collector";
import { fetchScripts } from "./bodies";
import { clearBadge, updateBadge } from "./badge";
import { mergeCookies, readCookies } from "./cookies";
import { getHeaders, mergeHostnameDetections } from "./detect";
import { reusableResult } from "./reuse";
import { hostnameCache, networkCache, RESCAN_DELAY, RESULT_CACHE_LIMIT, rescanTimers, resultCache, safeHostname, setBounded } from "./state";

export async function scanTab(tabId: number, reuseRecent = false, rescan = false): Promise<ScanResult | ScanError> {
  const startedAt = performance.now();
  const cached = resultCache.get(tabId);

  // A cached scan may only answer for the same document: comparing the URL
  // stops a tab that navigated elsewhere in the last 30 s from reporting the
  // previous site's technologies.
  if (reuseRecent && reusableResult(cached, await tabUrl(tabId))) return cached!.result;

  // Per-phase timings: a scan that suddenly takes 30 s needs to say which step
  // took the time instead of leaving it to guesswork.
  const phases: Record<string, number> = {};
  const time = async <T>(name: string, run: Promise<T>): Promise<T> => {
    const start = performance.now();
    try {
      return await run;
    } finally {
      phases[name] = Math.round(performance.now() - start);
    }
  };

  let page: RawPageSignals | null;

  try {
    page = await time("page", evaluateInTab(tabId, collectPageSignals));
  } catch {
    page = null;
  }

  if (!page) {
    await clearBadge(tabId);
    return { error: "restricted", message: "This page is off limits to extensions." };
  }

  const database = loadDatabase();
  // The database decides what the snapshot contains: two of 190 dom rules read
  // an attribute, none read a property or text, so the page is not walked for
  // what no rule consumes.
  const domRequest = {
    selectors: collectSelectors(database),
    attributes: collectDomAttributes(database),
    properties: collectDomProperties(database),
    text: collectDomText(database),
  };

  const [main, dom, browserCookies] = await Promise.all([
    time(
      "main",
      evaluateInTab(tabId, collectMainWorld, {
        world: "MAIN",
        args: [collectChains(database)],
      }),
    ).catch(() => null),
    time(
      "dom",
      evaluateInTab(tabId, collectDomMatches, {
        args: [domRequest],
      }),
    ).catch(() => null),
    time("cookies", readCookies(page.url)),
  ]);

  const headers = getHeaders(tabId, page.url);
  const [scriptBodies, assetHeads] = await Promise.all([
    time("scripts", fetchScripts(tabId, page.scriptSrc)),
    time(
      "assetHeads",
      evaluateInTab(tabId, collectAssetHeads, {
        args: [{ styles: page.styleSrc, scripts: page.scriptSrc }],
      }),
    ).catch(() => null),
  ]);
  const network = networkCache.get(tabId);
  const cookies = mergeCookies(page.cookies, browserCookies);
  const hostname = safeHostname(page.url);

  const analyzeStart = performance.now();

  const detections = analyze(
    {
      ...page,
      cookies,
      headers,
      js: main?.globals ?? {},
      runtime: main?.runtime ?? {},
      dom: dom ?? {},
      // `scripts` is script body text: the inline blocks the page carries plus
      // the fetched files. A later `scripts: <fetched bodies>` override used to
      // replace the inline blocks entirely, so inline-only fingerprints (the
      // Vite plugin-legacy marker, for example) never matched. `scriptText` stays
      // on the 4 KB file heads: its rules are library banner/version regexes and
      // a banner is always in the first bytes, so the 64 KB bodies would only
      // repeat work.
      scripts: [...page.scripts, ...scriptBodies.map((item) => item.body)],
      // One host per `scripts` entry, so a match inside a third-party file can be
      // reported as embedded rather than as the page's own stack. Inline blocks
      // have no host: they belong to the document.
      scriptOrigins: [...page.scripts.map(() => ""), ...scriptBodies.map((item) => hostnameOf(item.url))],
      scriptText: assetHeads?.script ?? [],
      styleText: assetHeads?.style ?? [],
      css: page.css,
      comments: page.comments,
      xhr: network ? [...network.xhr] : [],
    },
    database,
  );

  phases.database = Math.round(performance.now() - analyzeStart);
  phases.total = Math.round(performance.now() - startedAt);

  // An explicit rescan should not be second-guessed by yesterday's snapshot.
  if (rescan) hostnameCache.delete(hostname);

  const mergeStart = performance.now();
  const merged = mergeHostnameDetections(hostname, detections);
  phases.merge = Math.round(performance.now() - mergeStart);
  const result: ScanResult = {
    url: page.url,
    hostname,
    detections: merged,
    elapsed: Math.round(performance.now() - startedAt),
    timings: phases,
    scannedAt: Date.now(),
  };

  setBounded(resultCache, tabId, { url: page.url, result, at: Date.now() }, RESULT_CACHE_LIMIT);
  await updateBadge(tabId, merged.length);

  // A second pass only pays off when the first one saw an unfinished document
  // or scripts that were still arriving. Otherwise it is a duplicate full scan.
  const stillLoading = page.readyState !== "complete";
  const lateScripts = (network?.scripts.size ?? 0) > page.scriptSrc.length;
  if (!rescan && (stillLoading || lateScripts)) scheduleRescan(tabId, page.url);

  return result;
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

async function tabUrl(tabId: number): Promise<string | null> {
  try {
    const tab = await call<{ url?: string }>("tabs.get", tabId);
    return tab?.url ?? null;
  } catch {
    return null;
  }
}

export function scheduleRescan(tabId: number, url: string) {
  clearRescan(tabId);

  const timer = setTimeout(() => {
    rescanTimers.delete(tabId);
    const cached = resultCache.get(tabId);
    if (!cached || cached.url !== url) return;

    scanTab(tabId, false, true).catch(() => undefined);
  }, RESCAN_DELAY);

  rescanTimers.set(tabId, timer);
}

export function clearRescan(tabId: number) {
  const timer = rescanTimers.get(tabId);
  if (timer) clearTimeout(timer);
  rescanTimers.delete(tabId);
}
