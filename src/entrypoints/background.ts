// Service worker: the only place that touches the browser. It gathers signals
// the page cannot see (response headers, script and XHR hosts from webRequest,
// server-set cookies), injects the collectors from @/collector into the tab,
// then hands everything to analyze().
// State is in memory and keyed by tab id, plus a 24 h per-hostname detection
// cache; a fresh rescan drops the hostname entry before merging.
import { analyze, collectChains, collectDomProperties, collectSelectors, loadDatabase, type Detection, type ScanError, type ScanResult } from "@/engine";
import { apiNamespace, call, evaluateInTab } from "@/platform/extension";
import { collectAssetHeads, collectDomMatches, collectPageSignals, collectRuntimeVersions, collectWindowGlobals, type RawPageSignals } from "@/collector";

interface HeaderEntry {
  url: string;
  headers: Record<string, string[]>;
  at: number;
}

interface NetworkEntry {
  scripts: Set<string>;
  xhr: Set<string>;
}

interface CachedResult {
  url: string;
  result: ScanResult;
  at: number;
}

interface RuntimeMessage {
  type?: string;
  tabId?: number;
  force?: boolean;
}

const HEADER_TTL = 10 * 60 * 1000;
const RESULT_TTL = 30 * 1000;
const HOSTNAME_TTL = 24 * 60 * 60 * 1000;
const RESCAN_DELAY = 5000;
const MAX_SCRIPTS = 50;
const MAX_SCRIPT_CHARS = 300_000;
const MAX_TOTAL_SCRIPT_CHARS = 2_500_000;

const headerCache = new Map<number, HeaderEntry>();
const networkCache = new Map<number, NetworkEntry>();
const scriptCache = new Map<string, string>();
const resultCache = new Map<number, CachedResult>();
const hostnameCache = new Map<string, { detections: Detection[]; at: number }>();
const rescanTimers = new Map<number, ReturnType<typeof setTimeout>>();
const robotsCache = new Map<string, string>();

export default defineBackground(() => {
  const webRequest = apiNamespace<{
    onHeadersReceived?: {
      addListener: (listener: (details: any) => void, filter: { urls: string[] }, extra: string[]) => void;
    };
    onCompleted?: {
      addListener: (listener: (details: any) => void, filter: { urls: string[]; types?: string[] }) => void;
    };
  }>("webRequest");

  // Keep the main frame response headers of each tab.
  webRequest?.onHeadersReceived?.addListener(
    (details) => {
      if (details.tabId < 0 || details.type !== "main_frame") return;

      const headers: Record<string, string[]> = {};

      for (const header of details.responseHeaders ?? []) {
        const name = String(header.name).toLowerCase();
        (headers[name] ??= []).push(header.value ?? "");
      }

      headerCache.set(details.tabId, {
        url: details.url,
        headers,
        at: Date.now(),
      });
    },
    { urls: ["http://*/*", "https://*/*"] },
    ["responseHeaders"],
  );

  // Collect script URLs and API hostnames from the network. These signals are
  // invisible to a page-context snapshot but carry many SaaS fingerprints.
  webRequest?.onCompleted?.addListener(
    (details) => {
      if (details.tabId < 0 || !details.url) return;

      const entry = networkCache.get(details.tabId) ?? {
        scripts: new Set<string>(),
        xhr: new Set<string>(),
      };

      if (details.type === "script") entry.scripts.add(details.url);

      if (details.type === "xmlhttprequest") {
        try {
          const hostname = new URL(details.url).hostname;
          if (hostname) entry.xhr.add(hostname);
        } catch {
          // Ignore malformed request URLs.
        }
      }

      networkCache.set(details.tabId, entry);
    },
    { urls: ["http://*/*", "https://*/*"], types: ["script", "xmlhttprequest"] },
  );

  apiNamespace<{
    onRemoved?: { addListener: (listener: (tabId: number) => void) => void };
  }>("tabs")?.onRemoved?.addListener((tabId) => {
    headerCache.delete(tabId);
    networkCache.delete(tabId);
    resultCache.delete(tabId);
    clearRescan(tabId);
  });

  apiNamespace<{
    onMessage?: {
      addListener: (listener: (message: RuntimeMessage, sender: unknown, sendResponse: (response: unknown) => void) => boolean | void) => void;
    };
  }>("runtime")?.onMessage?.addListener((message, _sender, sendResponse) => {
    if ((message?.type === "stacklens:scan" || message?.type === "stacklens:refresh") && typeof message.tabId === "number") {
      const force = message.type === "stacklens:refresh" || message.force === true;

      scanTab(message.tabId, !force).then(sendResponse, (error) => sendResponse({ error: "failed", message: String(error) }));

      return true;
    }

    if (message?.type === "stacklens:meta") {
      sendResponse({ technologies: loadDatabase().technologies.length });
    }

    return false;
  });
});

async function scanTab(tabId: number, reuseRecent = false, rescan = false): Promise<ScanResult | ScanError> {
  const startedAt = performance.now();
  const cached = resultCache.get(tabId);

  if (reuseRecent && cached && Date.now() - cached.at < RESULT_TTL) return cached.result;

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
  const properties = collectDomProperties(database);

  const [globals, runtime, dom, browserCookies] = await Promise.all([
    time(
      "globals",
      evaluateInTab(tabId, collectWindowGlobals, {
        world: "MAIN",
        args: [collectChains(database)],
      }),
    ).catch(() => null),
    time("runtime", evaluateInTab(tabId, collectRuntimeVersions, { world: "MAIN" })).catch(() => null),
    time(
      "dom",
      evaluateInTab(tabId, collectDomMatches, {
        args: [collectSelectors(database), properties],
      }),
    ).catch(() => null),
    time("cookies", readCookies(page.url)),
  ]);

  const headers = getHeaders(tabId, page.url);
  const [scripts, assetHeads, robots] = await Promise.all([
    time("scripts", fetchScripts(tabId, page.scriptSrc)),
    time(
      "assetHeads",
      evaluateInTab(tabId, collectAssetHeads, {
        args: [{ styles: page.styleSrc, scripts: page.scriptSrc }],
      }),
    ).catch(() => null),
    time("robots", fetchRobots(page.url)),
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
      js: globals ?? {},
      runtime: runtime ?? {},
      dom: dom ?? {},
      scripts,
      scriptText: assetHeads?.script ?? [],
      styleText: assetHeads?.style ?? [],
      css: page.css,
      comments: page.comments,
      robots,
      text: page.text,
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

  resultCache.set(tabId, { url: page.url, result, at: Date.now() });
  await updateBadge(tabId, merged.length);

  if (!rescan) scheduleRescan(tabId, page.url);

  return result;
}

function getHeaders(tabId: number, url: string): Record<string, string[]> {
  const entry = headerCache.get(tabId);
  if (!entry) return {};
  if (Date.now() - entry.at >= HEADER_TTL || !isSameOrigin(entry.url, url)) return {};
  return entry.headers;
}

async function readCookies(url: string): Promise<Record<string, string[]>> {
  const result: Record<string, string[]> = {};

  try {
    const cookies = await call<Array<{ name: string; value: string }>>("cookies.getAll", { url });
    for (const cookie of cookies) {
      (result[cookie.name.toLowerCase()] ??= []).push(cookie.value);
    }
  } catch {
    // The cookies permission may be unavailable in a browser build.
  }

  return result;
}

function mergeCookies(documentCookies: Record<string, string[]>, browserCookies: Record<string, string[]>): Record<string, string[]> {
  const result: Record<string, string[]> = { ...documentCookies };

  for (const [name, values] of Object.entries(browserCookies)) {
    result[name] = values;
    // GA4 uses a random suffix on every property; keep the documented wildcard.
    if (/^_ga_[A-Z0-9]+$/.test(name)) result["_ga_*"] = values;
  }

  return result;
}

// Bodies are cached per URL across tabs, so a second scan of the same site costs
// nothing; the budgets above stop a heavy page from turning a scan into a download.
async function fetchScripts(tabId: number, pageScripts: string[]): Promise<string[]> {
  const network = networkCache.get(tabId);
  const urls = [...new Set([...pageScripts, ...(network?.scripts ?? [])])].slice(0, MAX_SCRIPTS);
  if (!urls.length) return [];

  const bodies: string[] = [];
  let spent = 0;

  await Promise.all(
    urls.map(async (url) => {
      if (spent >= MAX_TOTAL_SCRIPT_CHARS) return;

      let body = scriptCache.get(url);

      if (body === undefined) {
        try {
          const response = await fetch(url, {
            credentials: "omit",
            signal: AbortSignal.timeout(3000),
          });
          if (!response.ok) return;

          body = (await response.text()).slice(0, MAX_SCRIPT_CHARS);
          scriptCache.set(url, body);
        } catch {
          return;
        }
      }

      const allowed = Math.min(body.length, MAX_TOTAL_SCRIPT_CHARS - spent);
      if (allowed <= 0) return;

      spent += allowed;
      bodies.push(body.slice(0, allowed));
    }),
  );

  return bodies;
}

/** robots.txt is a small, cacheable, same-host public signal. */
async function fetchRobots(url: string): Promise<string> {
  let origin: string;

  try {
    origin = new URL(url).origin;
  } catch {
    return "";
  }

  const cached = robotsCache.get(origin);
  if (cached !== undefined) return cached;

  try {
    const response = await fetch(new URL("/robots.txt", origin), {
      credentials: "omit",
      signal: AbortSignal.timeout(2000),
    });
    const text = response.ok ? (await response.text()).slice(0, 100_000) : "";
    robotsCache.set(origin, text);
    return text;
  } catch {
    robotsCache.set(origin, "");
    return "";
  }
}

// 24 h accumulation per hostname: a signal seen on an earlier page of the same
// site still counts on this one. Higher confidence wins; on a tie, the longer
// version string (a truncated one is the worse answer).
function mergeHostnameDetections(hostname: string, current: Detection[]): Detection[] {
  const cached = hostnameCache.get(hostname);
  const previous = cached && Date.now() - cached.at < HOSTNAME_TTL ? cached.detections : [];
  const byName = new Map<string, Detection>();

  for (const detection of [...previous, ...current]) {
    const existing = byName.get(detection.name);

    if (!existing || detection.confidence > existing.confidence || (detection.confidence === existing.confidence && detection.version.length > existing.version.length)) {
      byName.set(detection.name, detection);
    }
  }

  const detections = [...byName.values()];
  hostnameCache.set(hostname, { detections, at: Date.now() });
  return detections;
}

function scheduleRescan(tabId: number, url: string) {
  clearRescan(tabId);

  const timer = setTimeout(() => {
    rescanTimers.delete(tabId);
    const cached = resultCache.get(tabId);
    if (!cached || cached.url !== url) return;

    scanTab(tabId, false, true).catch(() => undefined);
  }, RESCAN_DELAY);

  rescanTimers.set(tabId, timer);
}

function clearRescan(tabId: number) {
  const timer = rescanTimers.get(tabId);
  if (timer) clearTimeout(timer);
  rescanTimers.delete(tabId);
}

async function updateBadge(tabId: number, count: number) {
  await Promise.allSettled([
    call("action.setBadgeBackgroundColor", { tabId, color: "#2563eb" }),
    call("action.setBadgeTextColor", { tabId, color: "#ffffff" }),
    call("action.setBadgeText", { tabId, text: count ? String(count) : "" }),
  ]);
}

async function clearBadge(tabId: number) {
  try {
    await call("action.setBadgeText", { tabId, text: "" });
  } catch {
    // Ignore tabs that cannot show a badge.
  }
}

function isSameOrigin(a: string, b: string) {
  try {
    return new URL(a).origin === new URL(b).origin;
  } catch {
    return false;
  }
}

function safeHostname(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
