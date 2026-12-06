// Offline replay of frozen real-page signals. Guards against detection
// regressions when the database or engine changes.
//
// The fixtures are produced by `pnpm snapshot:live`. They cover the network
// and HTML channels (headers, meta, script URLs, inline scripts, text,
// comments, cookies). JS-global, runtime-instance and DOM channels are covered
// by tests/fixtures/pages.json instead.
import { analyze } from "@/engine";
import { loadDatabase } from "@/engine";
import type { PageSignals } from "@/engine";
import snapshots from "./fixtures/live-snapshots.json";

interface Snapshot {
  url: string;
  category?: string;
  signals: PageSignals;
  detections: { name: string; version: string }[];
}

const data = snapshots as unknown as { sites: Snapshot[] };

// Detections that were verified as false positives and deliberately removed.
// Keep this list explicit and short; an empty list means every frozen
// detection must survive.
const intentionalDrops = new Set<string>([
  // "https://example.com|Some Technology",
]);

export function runLiveRegressionChecks(expect: (name: string, condition: boolean, detail?: string) => void) {
  if (!data.sites.length) {
    // Snapshots are an optional artifact produced by `pnpm snapshot:live`.
    // Skipping keeps unit tests green before the first capture.
    expect("live snapshots optional before capture", true);
    return;
  }

  const database = loadDatabase();
  let checked = 0;

  for (const site of data.sites) {
    const result = analyze(site.signals, database);
    const names = new Set(result.map((detection) => detection.name));

    for (const expected of site.detections) {
      if (intentionalDrops.has(`${site.url}|${expected.name}`)) continue;
      checked += 1;
      expect(`live ${site.url} keeps ${expected.name}`, names.has(expected.name), `now: ${[...names].slice(0, 12).join(", ")}`);
    }
  }

  expect("live snapshots exercised", checked > 0, `${checked} frozen detections`);
}
