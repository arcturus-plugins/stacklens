// Live acceptance audit: real pages, both extensions, same browser session.
// This is the only script that drives a browser: headless Edge with StackLens
// (.output/chrome-mv3, so run `pnpm build` first) and an unpacked Wappalyzer
// folder (WAPPALYZER_PATH). Writes docs/live-audit-raw.json.
// Run: pnpm audit:live
//
// Loads StackLens and Wappalyzer as unpacked extensions in headless Edge,
// opens each URL in a real tab, and reads each extension's own detection
// result. Nothing here imports Wappalyzer rules; it only reads the results
// its shipped extension produces, purely as an external baseline.
//
// Usage:
//   node scripts/live-audit.mjs [--sites tests/sites/live-sites.json]
//                               [--out docs/live-audit-raw.json]
//                               [--limit N] [--settle 5000] [--port 9350]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const EDGE = process.env.EDGE_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const STACKLENS = join(ROOT, ".output", "chrome-mv3");
const WAPPALYZER = process.env.WAPPALYZER_PATH || "C:/Users/ice/Desktop/Wappalyzer - Technology profiler 6.12.9";
const sitesFile = join(ROOT, arg("sites", "tests/sites/live-sites.json"));
const outFile = join(ROOT, arg("out", "docs/live-audit-raw.json"));
const limit = Number(arg("limit", "0")) || Infinity;
const settle = Number(arg("settle", "5000"));
const port = Number(arg("port", "9350"));
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0";

if (!existsSync(STACKLENS)) {
  console.error("Build StackLens first: pnpm build");
  process.exit(1);
}
if (!existsSync(WAPPALYZER)) {
  console.error(`Wappalyzer not found at ${WAPPALYZER}`);
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ts = () => new Date().toISOString().slice(11, 19);
const log = (...a) => console.log(`[${ts()}]`, ...a);

const profile = mkdtempSync(join(tmpdir(), "stacklens-audit-"));
const browser = spawn(
  EDGE,
  [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    `--user-agent=${UA}`,
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
    `--disable-extensions-except=${STACKLENS},${WAPPALYZER}`,
    `--load-extension=${STACKLENS},${WAPPALYZER}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

let shuttingDown = false;
const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  try {
    browser.kill("SIGTERM");
  } catch {}
  setTimeout(() => {
    try {
      browser.kill("SIGKILL");
    } catch {}
  }, 800);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {}
};
process.on("exit", shutdown);
process.on("SIGINT", () => {
  shutdown();
  process.exit(130);
});
process.on("SIGTERM", () => {
  shutdown();
  process.exit(143);
});

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      }
    };
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await Promise.race([
      new Promise((res, rej) => {
        ws.onopen = res;
        ws.onerror = () => rej(new Error("ws open failed"));
      }),
      sleep(8000).then(() => {
        throw new Error("ws open timeout");
      }),
    ]);
    return new CDP(ws);
  }
  send(method, params = {}, ms = 20000) {
    const id = ++this.seq;
    return Promise.race([
      new Promise((res, rej) => {
        this.pending.set(id, { res, rej });
        this.ws.send(JSON.stringify({ id, method, params }));
      }),
      sleep(ms).then(() => {
        throw new Error(`cdp timeout ${method}`);
      }),
    ]);
  }
  async eval(expression, ms = 20000) {
    const r = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, ms);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async json(expression, ms = 20000) {
    const raw = await this.eval(expression, ms);
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

async function discover() {
  let list = [];
  for (let i = 0; i < 40; i++) {
    await sleep(400);
    try {
      list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    } catch {}
    if (list.filter((t) => t.type === "service_worker").length >= 3) break;
  }
  const sws = list.filter((t) => t.type === "service_worker");
  const found = {};
  for (const sw of sws) {
    const c = await CDP.connect(sw.webSocketDebuggerUrl);
    try {
      const info = await c.json(
        `(() => { try { const m = chrome.runtime.getManifest(); return JSON.stringify({ name: m.name, id: chrome.runtime.id }); } catch (e) { return JSON.stringify({ name: null }); } })()`,
      );
      if (info?.name) found[info.name] = { id: info.id, ws: sw.webSocketDebuggerUrl, url: sw.url };
    } catch {}
    c.close();
  }
  return found;
}

async function scanOne(slCdp, waCdp, site) {
  const started = Date.now();
  const record = { url: site.url, category: site.category, startedAt: new Date().toISOString() };

  let tabId = null;
  try {
    // 1. Open a background tab through the extension API so we get a numeric tab id.
    const created = await waCdp.json(`new Promise(r => chrome.tabs.create({ url: ${JSON.stringify(site.url)}, active: false }, t => r(t && t.id ? { id: t.id, url: t.url } : null)))`, 20000);
    if (!created) throw new Error("tab create failed");
    tabId = created.id;

    // 2. Wait for the load to complete. Some sites keep long-polling connections
    //    and never reach "complete"; we cap the wait and mark it.
    const deadline = Date.now() + 22000;
    let info = null;
    while (Date.now() < deadline) {
      info = await waCdp.json(`new Promise(r => chrome.tabs.get(${tabId}, t => r(t ? { status: t.status, url: t.url, title: t.title } : null)))`, 8000).catch(() => null);
      if (info && info.status === "complete") break;
      await sleep(500);
    }
    record.loaded = info?.status === "complete";
    record.loadTimedOut = !record.loaded;
    record.finalUrl = info?.url || null;
    record.title = info?.title || null;

    // 3. Let async scripts and the extensions' second pass finish.
    await sleep(settle);
    info = await waCdp.json(`new Promise(r => chrome.tabs.get(${tabId}, t => r(t ? { status: t.status, url: t.url, title: t.title } : null)))`, 8000).catch(() => null);
    const finalUrl = info?.url || record.finalUrl || site.url;
    record.finalUrl = finalUrl;

    // 4. StackLens: run its own scan through the message channel.
    const slExpr = `(async () => { try {
      const out = await chrome.scripting.executeScript({
        target: { tabId: ${tabId} },
        func: (tid) => new Promise((r) => chrome.runtime.sendMessage({ type: "stacklens:scan", tabId: tid }, r)),
        args: [${tabId}],
      });
      return JSON.stringify({ ok: true, result: out[0]?.result ?? null });
    } catch (e) { return JSON.stringify({ ok: false, error: String(e) }); } })()`;
    const sl = await slCdp.json(slExpr, 30000).catch((e) => ({ ok: false, error: String(e) }));
    if (sl?.ok && sl.result?.detections) {
      record.stacklens = {
        elapsed: sl.result.elapsed ?? null,
        timings: sl.result.timings ?? null,
        detections: sl.result.detections.map((d) => ({
          name: d.name,
          version: d.version || "",
          confidence: d.confidence,
          categories: (d.categories || []).map((c) => c.name),
          versionEvidence: (d.versionEvidence || []).map((v) => v.source),
          signals: d.signals || [],
        })),
      };
    } else {
      record.stacklens = { error: sl?.error || sl?.result?.error || "no result", detections: [] };
    }

    // 5. Wappalyzer: read its resolved detections for this tab.
    const waExpr = `(async () => { try {
      const r = await Driver.getDetectionsForTab({ id: ${tabId}, url: ${JSON.stringify(finalUrl)} });
      return JSON.stringify({ ok: true, detections: r });
    } catch (e) { return JSON.stringify({ ok: false, error: String(e) }); } })()`;
    const wa = await waCdp.json(waExpr, 25000).catch((e) => ({ ok: false, error: String(e) }));
    if (wa?.ok) {
      record.wappalyzer = {
        detections: (wa.detections || []).map((d) => ({
          name: d.name,
          version: d.version || "",
          confidence: d.confidence,
          categories: (d.categories || []).map((c) => c.name),
        })),
      };
    } else {
      record.wappalyzer = { error: wa?.error || "no result", detections: [] };
    }

    // Raw detections carry the exact signal Wappalyzer matched (pattern.type).
    // Direct detections have a pattern; implied ones do not. This is analysis
    // metadata only — no rule text is copied into StackLens.
    const rawExpr = `(() => { try {
      const r = Driver.cache?.tabResults?.[${tabId}];
      const map = (list) => (list || []).map((d) => ({
        name: d.technology?.name || "",
        type: d.pattern?.type || "",
        match: String(d.pattern?.match || "").slice(0, 160),
        version: d.version || "",
      }));
      return JSON.stringify({ ok: true, tab: map(r?.detections), host: map(Driver.cache?.hostnames?.[new URL(${JSON.stringify(finalUrl)}).hostname]?.detections) });
    } catch (e) { return JSON.stringify({ ok: false, error: String(e) }); } })()`;
    const raw = await waCdp.json(rawExpr, 15000).catch(() => null);
    if (raw?.ok) {
      record.wappalyzerRaw = {
        tab: (raw.tab || []).filter((d) => d.name),
        host: (raw.host || []).filter((d) => d.name),
      };
    }

    record.ok = !record.stacklens.error && !record.wappalyzer.error && (Boolean(record.loaded) || (record.stacklens.detections?.length || 0) + (record.wappalyzer.detections?.length || 0) > 0);
  } catch (e) {
    record.ok = false;
    record.error = String(e);
  } finally {
    if (tabId != null) {
      await waCdp.eval(`new Promise(r => chrome.tabs.remove(${tabId}, () => r(true)))`, 8000).catch(() => null);
    }
    record.ms = Date.now() - started;
  }
  return record;
}

function summarize(records) {
  const valid = records.filter((r) => r.ok);
  const slTotal = valid.reduce((n, r) => n + (r.stacklens?.detections?.length || 0), 0);
  const waTotal = valid.reduce((n, r) => n + (r.wappalyzer?.detections?.length || 0), 0);
  const shared = new Set();
  const onlySl = new Set();
  const onlyWa = new Set();
  for (const r of valid) {
    const a = new Set((r.stacklens?.detections || []).map((d) => d.name));
    const b = new Set((r.wappalyzer?.detections || []).map((d) => d.name));
    for (const n of a) (b.has(n) ? shared : onlySl).add(n);
    for (const n of b) if (!a.has(n)) onlyWa.add(n);
  }
  return {
    sites: records.length,
    valid: valid.length,
    failed: records.length - valid.length,
    stacklensDetections: slTotal,
    wappalyzerDetections: waTotal,
    avgStacklensPerSite: valid.length ? +(slTotal / valid.length).toFixed(2) : 0,
    avgWappalyzerPerSite: valid.length ? +(waTotal / valid.length).toFixed(2) : 0,
    sharedTechnologies: shared.size,
    stacklensOnly: onlySl.size,
    wappalyzerOnly: onlyWa.size,
    stacklensVersioned: valid.reduce((n, r) => n + (r.stacklens?.detections || []).filter((d) => d.version).length, 0),
    wappalyzerVersioned: valid.reduce((n, r) => n + (r.wappalyzer?.detections || []).filter((d) => d.version).length, 0),
  };
}

const data = JSON.parse(readFileSync(sitesFile, "utf8"));
const sites = data.sites.slice(0, limit);
log(`sites: ${sites.length}, settle ${settle}ms, edge ${EDGE}`);

const found = await discover();
const slKey = Object.keys(found).find((n) => n === "StackLens");
const waKey = Object.keys(found).find((n) => n.startsWith("Wappalyzer"));
if (!slKey || !waKey) {
  console.error("extensions not found:", JSON.stringify(Object.keys(found)));
  shutdown();
  process.exit(1);
}
log(`StackLens ${found[slKey].id} | Wappalyzer ${found[waKey].id}`);
const slCdp = await CDP.connect(found[slKey].ws);
const waCdp = await CDP.connect(found[waKey].ws);

mkdirSync(dirname(outFile), { recursive: true });
const records = [];
for (let i = 0; i < sites.length; i++) {
  const site = sites[i];
  const r = await scanOne(slCdp, waCdp, site);
  records.push(r);
  const sl = r.stacklens?.detections?.length ?? 0;
  const wa = r.wappalyzer?.detections?.length ?? 0;
  const flag = r.ok ? "ok " : "ERR";
  log(`${String(i + 1).padStart(3)}/${sites.length} ${flag} SL=${String(sl).padStart(2)} WA=${String(wa).padStart(2)} ${r.ms}ms ${site.url}${r.error ? "  " + r.error : ""}`);
  // Persist after every site so an interrupted run still yields data.
  writeFileSync(outFile, `${JSON.stringify({ generatedAt: new Date().toISOString(), summary: summarize(records), records }, null, 2)}\n`, "utf8");
  await sleep(800 + Math.floor(Math.random() * 700));
}

const summary = summarize(records);
writeFileSync(outFile, `${JSON.stringify({ generatedAt: new Date().toISOString(), summary, records }, null, 2)}\n`, "utf8");
log("SUMMARY", JSON.stringify(summary));
slCdp.close();
waCdp.close();
shutdown();
process.exit(0);
