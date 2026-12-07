// Release gate for the shipped artefacts. Reads the built manifests, package.json
// and the changelog, and fails when they disagree with each other or with what the
// stores require. Run after `pnpm build && pnpm build:firefox`; `pnpm test` and CI
// both call it.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

interface Manifest {
  manifest_version?: number;
  version?: string;
  permissions?: string[];
  host_permissions?: string[];
  icons?: Record<string, string>;
  action?: { default_popup?: string; default_icon?: Record<string, string> };
  background?: { service_worker?: string; scripts?: string[] };
  content_security_policy?: Record<string, string>;
  browser_specific_settings?: {
    gecko?: {
      id?: string;
      strict_min_version?: string;
      data_collection_permissions?: { required?: string[]; optional?: string[] };
    };
  };
}

const root = process.cwd();
let checks = 0;
let failures = 0;

function expect(name: string, condition: boolean, detail = "") {
  checks += 1;
  if (condition) {
    console.log(`ok   ${name}`);
    return;
  }

  failures += 1;
  console.error(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

const sorted = (values: string[] | undefined) => [...(values ?? [])].sort().join(",");

const pkg = readJson<{ version: string }>(join(root, "package.json"));
const changelog = readFileSync(join(root, "docs/changelog.md"), "utf8");
const newest = /^## (\S+) —/m.exec(changelog)?.[1];

expect("package version matches the newest changelog entry", newest === pkg.version, `${newest} vs ${pkg.version}`);

const chromePath = join(root, ".output/chrome-mv3/manifest.json");
const firefoxPath = join(root, ".output/firefox-mv3/manifest.json");

if (!existsSync(chromePath) || !existsSync(firefoxPath)) {
  // Build output is gitignored, so a fresh clone hits this. CI builds before
  // testing; a local run gets a warning instead of a false failure.
  console.warn("manifest: .output is missing — skipped (run `pnpm build && pnpm build:firefox`)");
  process.exit(2);
}

const chrome = readJson<Manifest>(chromePath);
const firefox = readJson<Manifest>(firefoxPath);

for (const [name, manifest] of [
  ["chrome", chrome],
  ["firefox", firefox],
] as const) {
  expect(`${name} is MV3`, manifest.manifest_version === 3, String(manifest.manifest_version));
  expect(`${name} version matches package.json`, manifest.version === pkg.version, String(manifest.version));
  expect(`${name} requests exactly the documented permissions`, sorted(manifest.permissions) === "cookies,scripting,webRequest", sorted(manifest.permissions));
  expect(`${name} can read http pages`, (manifest.host_permissions ?? []).includes("http://*/*"));
  expect(`${name} can read https pages`, (manifest.host_permissions ?? []).includes("https://*/*"));
  expect(`${name} ships the popup as its action`, manifest.action?.default_popup === "popup.html", String(manifest.action?.default_popup));
  expect(`${name} has a toolbar icon`, Boolean(manifest.action?.default_icon?.["128"]), JSON.stringify(manifest.action?.default_icon));
  expect(`${name} ships a 128px store icon`, Boolean(manifest.icons?.["128"]));
  expect(`${name} runs no remote code`, !JSON.stringify(manifest.content_security_policy ?? {}).includes("unsafe-eval"));
}

expect("chrome uses a service worker", chrome.background?.service_worker === "background.js", String(chrome.background?.service_worker));
expect("chrome carries no firefox block", chrome.browser_specific_settings === undefined);
expect("firefox uses an event page script", (firefox.background?.scripts ?? []).includes("background.js"), JSON.stringify(firefox.background));

const gecko = firefox.browser_specific_settings?.gecko;

// AMO rejects an @local id, and the id cannot be changed after the first upload.
expect("firefox id is a real address", /^[a-z0-9._-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(gecko?.id ?? ""), String(gecko?.id));
expect("firefox targets the consent-capable baseline", Number.parseInt(gecko?.strict_min_version ?? "0", 10) >= 140, String(gecko?.strict_min_version));
// Required for every new AMO submission since 2025-11-03; "none" is accurate
// because a scan never leaves the browser.
expect("firefox declares no data collection", (gecko?.data_collection_permissions?.required ?? []).join(",") === "none", JSON.stringify(gecko?.data_collection_permissions));

console.log(`manifest: ${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
