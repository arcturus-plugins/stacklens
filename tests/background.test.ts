// Checks for the service-worker helpers that do not need a browser. Imported by
// engine.test.ts so the same runner covers them.
import { fetchScripts } from "@/background/bodies";
import { mergeHostnameDetections } from "@/background/detect";
import { reusableResult } from "@/background/reuse";
import { MAX_TOTAL_SCRIPT_CHARS } from "@/background/state";
import type { Detection } from "@/engine";

type Expect = (name: string, condition: boolean, detail?: string) => void;

function detection(overrides: Partial<Detection>): Detection {
  return { name: "React", version: "", confidence: 100, categories: [], ...overrides };
}

export async function runBackgroundChecks(expect: Expect) {
  const now = 1_000_000;
  const cached = { url: "https://www.youtube.com/", result: {} as never, at: now - 5_000 };

  expect("cache answers the same page", reusableResult(cached, "https://www.youtube.com/", now));
  expect("cache does not answer a page that navigated away", reusableResult(cached, "https://www.reddit.com/", now) === false, "a tab that navigated must not report the previous site");
  expect("cache expires", reusableResult({ ...cached, at: now - 60_000 }, cached.url, now) === false);
  expect("no cached entry, no reuse", reusableResult(undefined, cached.url, now) === false);
  expect("unknown tab URL, no reuse", reusableResult(cached, null, now) === false);

  // An earlier page proved React only from a third-party file; a later page on
  // the same host proves it itself. The badge must not survive the merge.
  const host = "merge.example.com";
  const first = mergeHostnameDetections(host, [detection({ embedded: true, origins: ["cdn.widget.com"], signals: ["scripts"] })]);
  expect("embedded survives a first sighting", first[0]?.embedded === true);

  const second = mergeHostnameDetections(host, [detection({ embedded: false, origins: [], signals: ["js:React.version"] })]);
  expect("own evidence clears the embedded badge", second[0]?.embedded === false);
  expect("origins are unioned", second[0]?.origins?.includes("cdn.widget.com") === true, JSON.stringify(second[0]?.origins));

  await runFetchBudgetChecks(expect);
}

/**
 * Six workers fetch in parallel, so a `spent` check taken before the request
 * lets every one of them finish with a full 64 KB slice. The budget has to be
 * reserved before the fetch, not billed after it.
 */
async function runFetchBudgetChecks(expect: Expect) {
  const originalFetch = globalThis.fetch;
  const chunk = new TextEncoder().encode("x".repeat(100_000));

  globalThis.fetch = (async () => new Response(chunk, { status: 200 })) as typeof fetch;

  try {
    const urls = Array.from({ length: 50 }, (_, i) => `https://cdn.budget-test.dev/chunk-${i}.js`);
    const bodies = await fetchScripts(4242, urls);
    const total = bodies.reduce((sum, entry) => sum + entry.body.length, 0);

    expect("budget test fetched something", bodies.length > 0, String(bodies.length));
    expect("total body budget is never exceeded", total <= MAX_TOTAL_SCRIPT_CHARS, `${total} > ${MAX_TOTAL_SCRIPT_CHARS}`);
    expect("budget is filled, not abandoned", total > MAX_TOTAL_SCRIPT_CHARS - 100_000, `${total} of ${MAX_TOTAL_SCRIPT_CHARS}`);
    expect(
      "every body keeps its url",
      bodies.every((entry) => entry.url.startsWith("https://cdn.budget-test.dev/")),
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
}
