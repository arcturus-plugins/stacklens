// scanTab is the path every popup open takes: inject, fetch, analyse, cache,
// badge, maybe schedule a second pass. These checks drive it through a fake
// extension API so the orchestration is covered without a browser.
import { scanTab } from "@/background/scan";
import { hostnameCache, lastBadgeCount, networkCache, resultCache } from "@/background/state";
import type { RawPageSignals } from "@/collector";
import type { ScanError, ScanResult } from "@/engine";

type Expect = (name: string, condition: boolean, detail?: string) => void;

const PAGE: RawPageSignals = {
  url: "https://news.example.com/post/1",
  meta: { generator: ["WordPress 6.5.2"] },
  cookies: {},
  scriptSrc: [],
  styleSrc: [],
  scripts: [],
  protocol: "h2",
  text: "",
  css: [],
  comments: [],
  readyState: "complete",
};

interface Fake {
  page: RawPageSignals | null;
  injections: string[];
}

function installFakeApi(page: RawPageSignals | null): Fake {
  const fake: Fake = { page, injections: [] };

  const cb = (value: unknown) => (callback: (result: unknown) => void) => callback(value);

  const api = {
    runtime: { lastError: undefined },
    tabs: { get: (tabId: number, callback: (tab: unknown) => void) => callback({ id: tabId, url: fake.page?.url }) },
    cookies: { getAll: (_query: unknown, callback: (value: unknown) => void) => callback([]) },
    action: {
      setBadgeText: cb(undefined),
      setBadgeBackgroundColor: cb(undefined),
      setBadgeTextColor: cb(undefined),
    },
    scripting: {
      executeScript: (injection: { func?: { name?: string } }, callback: (value: unknown) => void) => {
        const name = injection.func?.name ?? "";
        fake.injections.push(name);

        // A page the browser refuses to inject is how `restricted` looks.
        if (!fake.page) return callback([]);
        if (name === "collectPageSignals") return callback([{ result: fake.page }]);
        if (name === "collectMainWorld") return callback([{ result: { globals: {}, runtime: {} } }]);
        if (name === "collectDomMatches") return callback([{ result: {} }]);
        if (name === "collectAssetHeads") return callback([{ result: { script: [], style: [] } }]);

        return callback([{ result: null }]);
      },
    },
  };

  (globalThis as unknown as { chrome: unknown }).chrome = api;
  return fake;
}

function reset() {
  resultCache.clear();
  hostnameCache.clear();
  networkCache.clear();
  lastBadgeCount.clear();
}

export async function runScanChecks(expect: Expect) {
  const original = (globalThis as unknown as { chrome?: unknown }).chrome;

  try {
    // 1. A page the browser blocks reports "restricted" instead of throwing.
    reset();
    installFakeApi(null);
    const blocked = (await scanTab(7, false, true)) as ScanError;
    expect("restricted page reports restricted", blocked.error === "restricted", JSON.stringify(blocked));
    expect("restricted page clears the badge", lastBadgeCount.get(7) === undefined);

    // 2. A normal scan detects, caches and badges.
    reset();
    const fake = installFakeApi({ ...PAGE });
    const result = (await scanTab(8, false, true)) as ScanResult;
    const wordpress = result.detections.find((detection) => detection.name === "WordPress");

    expect("scan detects WordPress", Boolean(wordpress), result.detections.map((item) => item.name).join(", "));
    expect("scan reports the generator version", wordpress?.version === "6.5.2", String(wordpress?.version));
    expect("scan records per-phase timings", typeof result.timings?.total === "number" && (result.timings?.total ?? -1) >= 0);
    expect("scan caches its result", resultCache.get(8)?.url === PAGE.url);
    expect("scan raises the badge", lastBadgeCount.get(8) === result.detections.length, String(lastBadgeCount.get(8)));
    expect(
      "scan injected every collector",
      fake.injections.includes("collectPageSignals") && fake.injections.includes("collectMainWorld") && fake.injections.includes("collectDomMatches") && fake.injections.includes("collectAssetHeads"),
      fake.injections.join(","),
    );
    expect("a finished document schedules no second pass", fake.injections.filter((name) => name === "collectPageSignals").length === 1);

    // 3. Re-opening the popup reuses the cached scan for the same document.
    const before = fake.injections.length;
    const reused = (await scanTab(8, true)) as ScanResult;
    expect("cached scan is reused", fake.injections.length === before, `${fake.injections.length} vs ${before}`);
    expect("cached scan returns the same result", reused === result);

    // 4. A tab that navigated must not be answered from the old entry.
    fake.page = { ...PAGE, url: "https://other.example.org/", meta: { generator: ["WordPress 6.5.2"] } };
    const rescanned = (await scanTab(8, true)) as ScanResult;
    expect("navigation forces a new scan", fake.injections.length > before, `${fake.injections.length} vs ${before}`);
    expect("navigation reports the new url", rescanned.url === "https://other.example.org/", rescanned.url);
  } finally {
    (globalThis as unknown as { chrome?: unknown }).chrome = original;
    reset();
  }
}
