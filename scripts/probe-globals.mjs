// Evidence probe: open real pages in a plain headless browser (no extensions)
// and report which window globals exist and what they contain. Used to verify
// candidate StackLens signatures against reality instead of guessing.
// Prints only; no files written.
//
// Run: pnpm probe:globals https://a.com https://b.com
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 9333;
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"];

const CANDIDATES = [
  "__core-js_shared__.version",
  "__NEXT_DATA__.buildId",
  "next.version",
  "next.router.version",
  "BOOMR.version",
  "BOOMR.plugins.MPULSE",
  "adobeDataLayer.version",
  "adobeDataLayer.length",
  "_satellite.buildInfo.version",
  "s_c",
  "utag.version",
  "mParticle",
  "KalturaPlayer",
  "KPSDK",
  "_pxAppId",
  "Redux.version",
  "Pinia.version",
  "AOS",
  "Qualtrics",
  "parcelRequire",
  "lintrk",
  "Swiper",
  "preact",
  "Redux",
  "Shopify.shop",
  "Sentry",
  "__SENTRY__",
  "_sentryDebugIds",
  "gsap",
  "_statsig",
  "Statsig",
  "__reactRouterVersion",
  "ReactRouter",
  "plausible",
  "angular",
  "Vue",
  "Vue.version",
  "__vite__mapDeps",
  "angular.version.full",
  "algoliasearch",
  "motion",
  "__framer",
  "framer",
  "TweenMax",
  "TweenLite",
  "TimelineMax",
  "Statsig",
  "__reactRouterVersion",
  "ReactRouter",
  "plausible",
  "angular",
  "Vue",
  "Vue.version",
  "__vite__mapDeps",
  "angular.version.full",
  "algoliasearch",
  "motion",
  "__framer",
  "framer",
  "TweenMax",
  "TweenLite",
  "TimelineMax",
  "gsap.version",
  "React.version",
  "ReactDOM.version",
  "motion",
];

const urls = process.argv.slice(2);
if (!urls.length) {
  console.error("usage: node scripts/probe-globals.mjs <url> [url...]");
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "stacklens-probe-"));
const edgeBinary =
  EDGE.find((path) => {
    try {
      return require("node:fs").existsSync(path);
    } catch {
      return false;
    }
  }) ?? EDGE[0];

const child = spawn(
  edgeBinary,
  [`--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-gpu", "about:blank"],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function listTargets() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page;
    } catch {
      // browser still starting
    }
    await sleep(250);
  }
  throw new Error("browser did not expose a page target");
}

class Cdp {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.opened = new Promise((resolve, reject) => {
      this.socket.addEventListener("open", () => resolve());
      this.socket.addEventListener("error", () => reject(new Error("socket error")));
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
      const entry = this.pending.get(message.id);
      if (!entry) return;
      this.pending.delete(message.id);
      message.error ? entry.reject(new Error(message.error.message)) : entry.resolve(message.result);
    });
  }

  send(method, params = {}) {
    this.id += 1;
    const id = this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    return result?.result?.value;
  }
}

function probeExpression() {
  return `(() => {
    const paths = ${JSON.stringify(CANDIDATES)};
    const read = (path) => {
      try {
        const value = path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), window);
        if (typeof value === "function") return "function";
        if (typeof value === "object" && value !== null) return "object(" + (Object.keys(value).length) + ")";
        return value === undefined ? null : String(value).slice(0, 60);
      } catch (e) { return null; }
    };
    const out = {};
    for (const path of paths) out[path] = read(path);
    const styled = document.querySelector("style[data-styled-version]");
    out["dom:style[data-styled-version]"] = styled ? styled.getAttribute("data-styled-version") : null;
    const keys = Object.keys(window).filter((k) => /^(next|__NEXT|__core|__styled|BOOMR|adobe|_satellite|Kaltura|KPSDK|_px|gsap|Tween|Timeline|__react|plausible|framer|motion|algolia|_statsig|Statsig|angular)/.test(k));
    out.__keys = keys.slice(0, 25);
    out.__cookie = document.cookie
      .split("; ")
      .map((item) => item.split("=")[0])
      .filter((name) => /^(ak_|bm_|_abck|_px|_ga)/.test(name))
      .join(",");
    out.__res = performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => /doubleclick|algolia|taboola|statsig|plausible|vite|vue/i.test(name))
      .slice(0, 12);
    return JSON.stringify(out);
  })()`;
}

const page = await listTargets();
const cdp = new Cdp(page.webSocketDebuggerUrl);
await cdp.opened;
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");

const results = [];

for (const url of urls) {
  const started = Date.now();
  const record = { url, ok: false };
  try {
    await cdp.send("Page.navigate", { url });
    for (let attempt = 0; attempt < 80; attempt += 1) {
      await sleep(300);
      const ready = await cdp.evaluate("document.readyState").catch(() => null);
      if (ready === "complete") break;
    }
    await sleep(4500);
    const payload = await cdp.evaluate(probeExpression());
    record.globals = payload ? JSON.parse(payload) : null;
    record.ok = Boolean(record.globals);
  } catch (e) {
    record.error = String(e);
  }
  record.ms = Date.now() - started;
  results.push(record);
  console.log(`\n=== ${url} (${record.ms}ms) ok=${record.ok}`);
  const globals = record.globals || {};
  for (const [key, value] of Object.entries(globals)) {
    if (key === "__keys") continue;
    if (value === null) continue;
    console.log(`  ${key.padEnd(34)} ${value}`);
  }
  console.log(`  __keys: ${(globals.__keys || []).join(", ")}`);
}

child.kill();
await sleep(500);
try {
  rmSync(profile, { recursive: true, force: true });
} catch {
  // profile cleanup is best-effort
}
