// Read-only index of what the signature library already covers, plus the naming
// and categorisation rules the discovery pass applies to new packages.
// Reads src/signatures/data only, never writes.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { asArray, isObject, isString, readJson } from "./json.ts";

const DATA_DIR = join(process.cwd(), "src", "signatures", "data");

/** Every signal that carries a rule string, so `isKnown` sees all of them. */
const SIGNAL_KEYS = [
  "js",
  "runtime",
  "cookies",
  "headers",
  "meta",
  "scriptSrc",
  "styleSrc",
  "styleText",
  "scriptText",
  "scripts",
  "url",
  "protocol",
  "dom",
  "text",
  "css",
  "xhr",
  "comments",
  "robots",
] as const;

export interface LibraryIndex {
  /** Lower-cased technology names. */
  names: Set<string>;
  /** Category ids declared by any shard. */
  categories: Set<string>;
  /** Rule strings and signal keys, used to spot a package we already describe. */
  tokens: string[];
}

function collectRules(value: unknown, into: string[]): void {
  if (isString(value)) {
    if (value.length > 3) into.push(value.toLowerCase());
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectRules(item, into);
    return;
  }
  if (isObject(value) && isString(value.pattern)) {
    if (value.pattern.length > 3) into.push(value.pattern.toLowerCase());
  }
}

export function loadLibrary(): LibraryIndex {
  const names = new Set<string>();
  const categories = new Set<string>();
  const tokens: string[] = [];

  for (const file of readdirSync(DATA_DIR).filter((name) => name.endsWith(".json"))) {
    const shard = readJson<{ categories?: Record<string, unknown>; technologies?: unknown[] }>(join(DATA_DIR, file));
    for (const id of Object.keys(shard.categories ?? {})) categories.add(id);

    for (const tech of asArray(shard.technologies)) {
      if (!isObject(tech)) continue;
      if (isString(tech.name)) names.add(tech.name.toLowerCase());

      for (const key of SIGNAL_KEYS) {
        const value = tech[key];
        if (value === undefined) continue;
        collectRules(value, tokens);
        if (isObject(value)) for (const signal of Object.keys(value)) tokens.push(signal.toLowerCase());
      }
    }
  }

  return { names, categories, tokens };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Bare package name without its scope, which is what rules usually name. */
export function baseName(pkg: string): string {
  const slash = pkg.indexOf("/");
  return slash >= 0 ? pkg.slice(slash + 1) : pkg;
}

/** Build variants of a library are the same technology under a different file. */
const VARIANT_SUFFIX = /[-.](?:es|esm|cjs|umd|min|browser|next|dist|all)$/;

/**
 * True when the library already has a rule or a name for this package.
 * Deliberately conservative: a false positive here only means we skip a package
 * that a human can still add by hand.
 */
export function isKnown(library: LibraryIndex, pkg: string): boolean {
  const lower = pkg.toLowerCase();
  const base = baseName(pkg).toLowerCase();
  const stripped = base.replace(VARIANT_SUFFIX, "");
  const candidates = new Set([lower, base]);
  if (stripped !== base) candidates.add(stripped);

  for (const name of candidates) if (library.names.has(name)) return true;

  return [...candidates].some((name) => {
    const token = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(name)}(?:[^a-z0-9]|$)`, "i");
    return library.tokens.some((rule) => token.test(rule));
  });
}

const WORD_CASE: Record<string, string> = {
  js: "JS",
  ts: "TS",
  ui: "UI",
  ux: "UX",
  css: "CSS",
  html: "HTML",
  svg: "SVG",
  api: "API",
  sdk: "SDK",
  dom: "DOM",
  json: "JSON",
  http: "HTTP",
  url: "URL",
  id: "ID",
  sql: "SQL",
  db: "DB",
  ai: "AI",
  ml: "ML",
  gpu: "GPU",
  rpc: "RPC",
  grpc: "gRPC",
  wasm: "WASM",
  webgl: "WebGL",
  webgpu: "WebGPU",
  pdf: "PDF",
  "3d": "3D",
  "2d": "2D",
  i18n: "i18n",
  a11y: "a11y",
  md: "MD",
  xml: "XML",
  jwt: "JWT",
  oauth: "OAuth",
  ssr: "SSR",
  csr: "CSR",
  ssg: "SSG",
};

/** Vendor spellings the mechanical title-casing cannot recover on its own. */
const SPECIAL_NAMES: Record<string, string> = {
  jquery: "jQuery",
  videojs: "Video.js",
  fontawesome: "Font Awesome",
  fingerprintjs: "FingerprintJS",
  instantsearch: "InstantSearch",
  "js-cookie": "JavaScript Cookie",
  dotlottie: "dotLottie",
  three: "three.js",
  d3: "D3",
  lodash: "Lodash",
  showdown: "Showdown",
};

/** "emoji-mart" → "Emoji Mart", "vue-router" → "Vue Router", "p5" stays "p5". */
export function displayName(pkg: string): string {
  const base = baseName(pkg);
  if (/^[0-9]/.test(base)) return base;

  const special = SPECIAL_NAMES[base.toLowerCase()];
  if (special) return special;

  const words = base.split(/[-_.]/).filter(Boolean);
  const titled = words.map((word) => {
    const known = WORD_CASE[word.toLowerCase()] ?? SPECIAL_NAMES[word.toLowerCase()];
    if (known) return known;
    return word.charAt(0).toUpperCase() + word.slice(1);
  });

  return titled.join(" ").trim();
}

/** Keyword → category, scored so one stray "css" keyword cannot outvote "widget". */
const CATEGORY_KEYWORDS: [string, string[]][] = [
  ["router", ["router", "routing", "history"]],
  ["state", ["state-management", "state", "store"]],
  ["design-system", ["design-system", "design-tokens", "design-token"]],
  ["rich-text", ["rich-text-editor", "wysiwyg", "rich-text", "editor"]],
  ["chart", ["chart", "charts", "graph", "graphs", "data-visualization", "visualization", "plot"]],
  ["maps", ["map", "maps", "geojson", "geo", "gis"]],
  ["analytics", ["analytics", "web-analytics", "tracking", "pageview", "telemetry"]],
  ["monitoring", ["monitoring", "error-tracking", "apm", "observability", "rum", "logging"]],
  ["ab-testing", ["ab-testing", "a-b-testing", "experiment", "experimentation", "feature-flags", "feature-flag"]],
  ["consent", ["consent", "cookie-consent", "gdpr", "privacy"]],
  ["chat", ["chat", "chat-widget", "messaging", "livechat", "support"]],
  ["payment", ["payment", "payments", "checkout", "billing"]],
  ["ecommerce", ["ecommerce", "e-commerce", "shop", "storefront", "cart", "product"]],
  ["cms", ["cms", "content-management", "headless-cms"]],
  ["ssg", ["static-site-generator", "ssg", "jamstack"]],
  ["captcha", ["captcha", "bot-detection"]],
  ["video", ["video", "video-player", "player", "streaming", "hls"]],
  ["icon", ["icon", "icons", "icon-pack", "svg-icons"]],
  ["animation", ["animation", "animations", "motion", "transition", "transitions"]],
  ["font", ["font", "fonts", "webfont", "typeface"]],
  [
    "ui",
    ["ui", "component", "components", "component-library", "react-component", "vue-component", "carousel", "slider", "modal", "tooltip", "layout", "input", "form", "widget", "select", "dropdown"],
  ],
  ["css", ["css", "css-framework", "tailwind", "postcss"]],
  ["graphql", ["graphql", "graphql-client"]],
  ["websocket", ["websocket", "websockets", "socket", "realtime", "real-time"]],
  ["search", ["search", "search-ui", "autocomplete", "fuzzy-search", "algolia"]],
  ["pwa", ["pwa", "service-worker", "push-notifications", "web-push"]],
  ["tag-manager", ["tag-manager", "tag-management"]],
  ["ads", ["ads", "advertising", "ad-server", "adtech"]],
  ["marketing", ["marketing", "crm", "campaign"]],
  ["security", ["security", "waf", "fraud", "fingerprint", "fingerprinting", "bot-detection", "antispam", "anti-bot"]],
  ["js-library", ["library", "utilities", "utility", "toolkit", "helper"]],
];

export function inferCategory(library: LibraryIndex, keywords: readonly string[], fallback: string): string {
  const lower = keywords.map((keyword) => keyword.toLowerCase());
  let best = "";
  let bestScore = 0;

  for (const [category, needles] of CATEGORY_KEYWORDS) {
    if (!library.categories.has(category)) continue;
    const score = needles.reduce((total, needle) => (lower.includes(needle) ? total + 1 : total), 0);
    // Strict `>` keeps the earlier, more specific category on a tie.
    if (score > bestScore) {
      bestScore = score;
      best = category;
    }
  }

  if (best) return best;
  if (library.categories.has(fallback)) return fallback;
  return "js-library";
}
