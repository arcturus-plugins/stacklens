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
//   node scripts/live-audit.ts [--sites tests/sites/live-sites.json]
//                              [--out docs/live-audit-raw.json]
//                              [--limit N] [--settle 5000] [--port 9350]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AuditDetection, AuditRecord, AuditSide, WappalyzerRaw } from "./lib/audit.ts";
import { summarize } from "./lib/audit.ts";
import { argValue as parseArg } from "./lib/args.ts";
import { jsonText, readJson } from "./lib/json.ts";

/** A site list entry from tests/sites/live-sites.json. */
interface SiteEntry {
  url: string;
  category?: string;
}

/** A browser target from the DevTools HTTP endpoint. */
interface TargetInfo {
  type: string;
  url: string;
  webSocketDebuggerUrl: string;
}

/** A service worker that turned out to be one of the two extensions. */
interface ExtensionTarget {
  id: string;
  ws: string;
  url: string;
}

/** Result envelope of a DevTools protocol command. */
interface CdpResult {
  exceptionDetails?: { text?: string; exception?: { description?: string } };
  result?: { value?: unknown };
}

interface Pending {
  res: (value: CdpResult) => void;
  rej: (error: Error) => void;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const arg = (name: string, fallback: string): string => parseArg(args, `--${name}`, fallback);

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

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const ts = (): string => new Date().toISOString().slice(11, 19);
const log = (...a: unknown[]): void => console.log(`[${ts()}]`, ...a);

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
const shutdown = (): void => {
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

/** Thin promise wrapper over one DevTools WebSocket. */
class CDP {
  private ws: WebSocket;
  private seq = 0;
  private pending = new Map<number, Pending>();

  constructor(ws: WebSocket) {
    this.ws = ws;
    ws.onmessage = (e: MessageEvent) => {
      const m = JSON.parse(String(e.data)) as { id?: number; error?: unknown; result?: CdpResult };
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id) as Pending;
        this.pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result ?? {});
      }
    };
  }

  static async connect(url: string): Promise<CDP> {
    const ws = new WebSocket(url);
    await Promise.race([
      new Promise<void>((res, rej) => {
        ws.onopen = () => res();
        ws.onerror = () => rej(new Error("ws open failed"));
      }),
      sleep(8000).then(() => {
        throw new Error("ws open timeout");
      }),
    ]);
    return new CDP(ws);
  }

  send(method: string, params: Record<string, unknown> = {}, ms = 20000): Promise<CdpResult> {
    const id = ++this.seq;
    return Promise.race([
      new Promise<CdpResult>((res, rej) => {
        this.pending.set(id, { res, rej });
        this.ws.send(JSON.stringify({ id, method, params }));
      }),
      sleep(ms).then(() => {
        throw new Error(`cdp timeout ${method}`);
      }),
    ]);
  }

  async eval(expression: string, ms = 20000): Promise<unknown> {
    const r = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, ms);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  }

  async json<T = unknown>(expression: string, ms = 20000): Promise<T> {
    const raw = await this.eval(expression, ms);
    return (typeof raw === "string" ? JSON.parse(raw) : raw) as T;
  }

  close(): void {
    try {
      this.ws.close();
    } catch {}
  }
}

async function discover(): Promise<Record<string, ExtensionTarget>> {
  let list: TargetInfo[] = [];
  for (let i = 0; i < 40; i++) {
    await sleep(400);
    try {
      list = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as TargetInfo[];
    } catch {}
    if (list.filter((t) => t.type === "service_worker").length >= 3) break;
  }
  const sws = list.filter((t) => t.type === "service_worker");
  const found: Record<string, ExtensionTarget> = {};
  for (const sw of sws) {
    const c = await CDP.connect(sw.webSocketDebuggerUrl);
    try {
      const info = await c.json<{ name: string | null; id?: string } | null>(
        `(() => { try { const m = chrome.runtime.getManifest(); return JSON.stringify({ name: m.name, id: chrome.runtime.id }); } catch (e) { return JSON.stringify({ name: null }); } })()`,
      );
      if (info?.name) found[info.name] = { id: info.id ?? "", ws: sw.webSocketDebuggerUrl, url: sw.url };
    } catch {}
    c.close();
  }
  return found;
}

/** Fields read out of a page tab, as returned by the chrome.tabs.get expression. */
interface TabInfo {
  status?: string;
  url?: string;
  title?: string;
}

/** Raw detections Wappalyzer keeps in its own cache, used only as explanation. */
interface WappalyzerRawHit {
  name?: string;
  type?: string;
  match?: string;
  version?: string;
}

interface RawCacheDump {
  tab?: WappalyzerRawHit[];
  host?: WappalyzerRawHit[];
}

/** The detection object the StackLens tab sends back. */
interface StackLensPayload {
  ok?: boolean;
  error?: string;
  result?: {
    elapsed?: number;
    timings?: Record<string, number>;
    error?: string;
    detections?: {
      name: string;
      version?: string;
      confidence?: number;
      categories?: { name: string }[];
      versionEvidence?: { source: string }[];
      signals?: string[];
      origins?: string[];
      embedded?: boolean;
    }[];
  } | null;
}

/** The detection array Wappalyzer's Driver returns for a tab. */
interface WappalyzerPayload {
  ok?: boolean;
  error?: string;
  detections?: {
    name: string;
    version?: string;
    confidence?: number;
    categories?: { name: string }[];
  }[];
}

async function scanOne(slCdp: CDP, waCdp: CDP, site: SiteEntry): Promise<AuditRecord> {
  const started = Date.now();
  const record: AuditRecord = { url: site.url, category: site.category, startedAt: new Date().toISOString(), ok: false };

  let tabId: number | null = null;
  try {
    // 1. Open a background tab through the extension API so we get a numeric tab id.
    const created = await waCdp.json<{ id: number; url: string } | null>(
      `new Promise(r => chrome.tabs.create({ url: ${JSON.stringify(site.url)}, active: false }, t => r(t && t.id ? { id: t.id, url: t.url } : null)))`,
      20000,
    );
    if (!created) throw new Error("tab create failed");
    tabId = created.id;

    // 2. Wait for the load to complete. Some sites keep long-polling connections
    //    and never reach "complete"; we cap the wait and mark it.
    const deadline = Date.now() + 22000;
    let info: TabInfo | null = null;
    while (Date.now() < deadline) {
      info = await waCdp.json<TabInfo | null>(`new Promise(r => chrome.tabs.get(${tabId}, t => r(t ? { status: t.status, url: t.url, title: t.title } : null)))`, 8000).catch(() => null);
      if (info && info.status === "complete") break;
      await sleep(500);
    }
    record.loaded = info?.status === "complete";
    record.loadTimedOut = !record.loaded;
    record.finalUrl = info?.url || null;
    record.title = info?.title || null;

    // 3. Let async scripts and the extensions' second pass finish.
    await sleep(settle);
    info = await waCdp.json<TabInfo | null>(`new Promise(r => chrome.tabs.get(${tabId}, t => r(t ? { status: t.status, url: t.url, title: t.title } : null)))`, 8000).catch(() => null);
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
    const sl = await slCdp.json<StackLensPayload>(slExpr, 30000).catch((e: unknown): StackLensPayload => ({ ok: false, error: String(e), result: null }));
    const slDetections = sl?.result?.detections;
    if (sl?.ok && slDetections) {
      record.stacklens = {
        elapsed: sl.result?.elapsed ?? null,
        timings: sl.result?.timings ?? null,
        detections: slDetections.map((d): AuditDetection => ({
          name: d.name,
          version: d.version || "",
          confidence: d.confidence,
          categories: (d.categories || []).map((c) => c.name),
          versionEvidence: (d.versionEvidence || []).map((v) => v.source),
          signals: d.signals || [],
          origins: d.origins ?? [],
          embedded: d.embedded ?? false,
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
    const wa = await waCdp.json<WappalyzerPayload>(waExpr, 25000).catch((e: unknown): WappalyzerPayload => ({ ok: false, error: String(e), detections: [] }));
    if (wa?.ok) {
      record.wappalyzer = {
        detections: (wa.detections || []).map((d): AuditDetection => ({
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
    const raw = await waCdp.json<{ ok?: boolean; tab?: WappalyzerRawHit[]; host?: WappalyzerRawHit[] } | null>(rawExpr, 15000).catch(() => null);
    if (raw?.ok) {
      const keep = (hit: WappalyzerRawHit): boolean => Boolean(hit.name);
      const wappalyzerRaw: WappalyzerRaw = {
        tab: (raw.tab || []).filter(keep).map((d) => ({ name: d.name ?? "", type: d.type ?? "", match: d.match ?? "", version: d.version ?? "" })),
        host: (raw.host || []).filter(keep).map((d) => ({ name: d.name ?? "", type: d.type ?? "", match: d.match ?? "", version: d.version ?? "" })),
      };
      record.wappalyzerRaw = wappalyzerRaw;
    }

    const slSide: AuditSide = record.stacklens ?? { detections: [] };
    const waSide: AuditSide = record.wappalyzer ?? { detections: [] };
    record.ok = !slSide.error && !waSide.error && (Boolean(record.loaded) || slSide.detections.length + waSide.detections.length > 0);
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

const data = readJson<{ sites: SiteEntry[] }>(sitesFile);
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
const slTarget = found[slKey] as ExtensionTarget;
const waTarget = found[waKey] as ExtensionTarget;
log(`StackLens ${slTarget.id} | Wappalyzer ${waTarget.id}`);
const slCdp = await CDP.connect(slTarget.ws);
const waCdp = await CDP.connect(waTarget.ws);

mkdirSync(dirname(outFile), { recursive: true });
const records: AuditRecord[] = [];
for (let i = 0; i < sites.length; i++) {
  const site = sites[i] as SiteEntry;
  const r = await scanOne(slCdp, waCdp, site);
  records.push(r);
  const sl = r.stacklens?.detections.length ?? 0;
  const wa = r.wappalyzer?.detections.length ?? 0;
  const flag = r.ok ? "ok " : "ERR";
  log(`${String(i + 1).padStart(3)}/${sites.length} ${flag} SL=${String(sl).padStart(2)} WA=${String(wa).padStart(2)} ${r.ms}ms ${site.url}${r.error ? "  " + r.error : ""}`);
  // Persist after every site so an interrupted run still yields data.
  writeFileSync(outFile, jsonText({ generatedAt: new Date().toISOString(), summary: summarize(records), records }), "utf8");
  await sleep(800 + Math.floor(Math.random() * 700));
}

const summary = summarize(records);
writeFileSync(outFile, jsonText({ generatedAt: new Date().toISOString(), summary, records }), "utf8");
log("SUMMARY", JSON.stringify(summary));
slCdp.close();
waCdp.close();
shutdown();
process.exit(0);
