// What the monthly discovery pass looks for, and how hard it filters.
// Plain data plus a few pure helpers, so the thresholds can be reviewed like rules.
//
// A query is a public npm search string. `category` is the category a hit falls
// back to when its own keywords say nothing more specific (see lib/library.ts).

export interface WatchQuery {
  text: string;
  category: string;
}

export const queries: WatchQuery[] = [
  { text: "keywords:react-component", category: "ui" },
  { text: "keywords:vue-plugin", category: "ui" },
  { text: "keywords:web-components", category: "ui" },
  { text: "keywords:design-system", category: "design-system" },
  { text: "keywords:analytics", category: "analytics" },
  { text: "keywords:web-analytics", category: "analytics" },
  { text: "keywords:error-tracking", category: "monitoring" },
  { text: "keywords:feature-flags", category: "ab-testing" },
  { text: "keywords:chat-widget", category: "chat" },
  { text: "keywords:consent", category: "consent" },
  { text: "keywords:ecommerce", category: "ecommerce" },
  { text: "keywords:payment", category: "payment" },
  { text: "keywords:charts", category: "chart" },
  { text: "keywords:data-visualization", category: "chart" },
  { text: "keywords:map", category: "maps" },
  { text: "keywords:carousel", category: "ui" },
  { text: "keywords:rich-text-editor", category: "rich-text" },
  { text: "keywords:captcha", category: "captcha" },
  { text: "keywords:video-player", category: "video" },
  { text: "keywords:webgl", category: "js-library" },
  { text: "keywords:static-site-generator", category: "ssg" },
  { text: "keywords:state-management", category: "state" },
  { text: "keywords:icons", category: "icon" },
  { text: "keywords:animation", category: "animation" },
  { text: "keywords:tag-manager", category: "tag-manager" },
  { text: "keywords:cms", category: "cms" },
  { text: "keywords:search-ui", category: "search" },
  { text: "keywords:web-push", category: "pwa" },
];

/**
 * The server-side lane. A backend, a database or a CDN never ships a script tag,
 * so none of these packages can be promoted from registry metadata: they are
 * listed for review with the signal that would prove them on a live site. The
 * category is the fallback a hit lands in when its keywords say nothing sharper.
 */
export const serverQueries: WatchQuery[] = [
  { text: "keywords:web-framework", category: "framework" },
  { text: "keywords:http-server", category: "server" },
  { text: "keywords:server", category: "server" },
  { text: "keywords:reverse-proxy", category: "api-gateway" },
  { text: "keywords:api-gateway", category: "api-gateway" },
  { text: "keywords:rate-limiting", category: "api-gateway" },
  { text: "keywords:database", category: "database" },
  { text: "keywords:database-driver", category: "database" },
  { text: "keywords:orm", category: "database" },
  { text: "keywords:cache", category: "cache" },
  { text: "keywords:redis", category: "cache" },
  { text: "keywords:cdn", category: "cdn" },
  { text: "keywords:waf", category: "waf" },
  { text: "keywords:hosting", category: "hosting" },
  { text: "keywords:paas", category: "paas" },
  { text: "keywords:serverless", category: "paas" },
  { text: "keywords:smtp", category: "email" },
  { text: "keywords:email-sender", category: "email" },
  { text: "keywords:graphql-server", category: "graphql" },
  { text: "keywords:authentication", category: "auth" },
  { text: "keywords:oauth", category: "auth" },
  { text: "keywords:observability", category: "monitoring" },
  { text: "keywords:apm", category: "monitoring" },
  { text: "keywords:search-engine", category: "search" },
  { text: "keywords:http-client", category: "http" },
];

export const limits = {
  /** Hits requested per query; the registry caps a page at 250. */
  perQuery: 50,
  /** Hits kept per query after the registry's own relevance ranking. */
  perQueryKept: 15,
  /** Minimum weekly downloads before a package is worth a manifest lookup. */
  minWeeklyDownloads: 30_000,
  /** A rule only lands in a shard by itself above this many weekly downloads. */
  minPromoteDownloads: 100_000,
  /** Monthly CDN hits a search-only package needs before it is queued at all. */
  minCdnHits: 200_000,
  /** Monthly CDN hits that make a candidate safe to promote without a human. */
  minPromoteCdnHits: 2_000_000,
  /** Per-package jsDelivr lookups one run may spend on search-only candidates. */
  maxCdnChecks: 120,
  /** Packages that have not been published in this long are not "new tech". */
  maxAgeDays: 1_200,
  /** Candidates written to the queue per run. */
  maxCandidates: 40,
  /** Rules one weekly run may append without a human editing them. */
  maxPromotions: 12,
  /** Short names are too ambiguous to build a CDN pattern from. */
  minNameLength: 4,
  /** Manifests fetched per run; the queue is capped far below this. */
  maxManifests: 160,
};

// Packages that are build or test tooling almost never appear in a page's
// script tags, so a CDN-path rule for them is noise rather than coverage.
export const buildToolingKeywords = [
  "cli",
  "build-tool",
  "bundler",
  "compiler",
  "eslint",
  "prettier",
  "babel-plugin",
  "vite-plugin",
  "webpack-plugin",
  "rollup-plugin",
  "postcss-plugin",
  "testing",
  "test",
  "jest",
  "vitest",
  "storybook",
  "typescript-types",
];

export const buildToolingNamePattern = /^(?:eslint|prettier|typescript|webpack|rollup|vite-plugin|@types\/|@typescript-eslint\/)/;

/** Dependency names that are frameworks' private internals, not page-visible tech. */
export const internalNamePattern = /-(?:internals|shared|runtime-core|compiler-core|test-utils)$/;

/**
 * Internal packages that still ship a browser bundle but are never a page's own
 * technology: they appear because a build tool or another library imports them.
 * `-mapping`, `-timer` and friends are monorepo parts of something bigger.
 */
export const internalPartPattern = /(?:^|[-/])(?:utils?|helpers?|shared|internals|mapping|timer|constants|types|codegen|eslint-config)$/;

/**
 * Keywords that make a package a product a page loads on purpose. A package
 * whose keywords miss all of these is kept for review instead of being promoted:
 * "utils" and "mapping" describe a dependency, not something worth a rule.
 */
export const productKeywords = [
  "ui",
  "component",
  "components",
  "widget",
  "widgets",
  "plugin",
  "plugins",
  "sdk",
  "chart",
  "charts",
  "analytics",
  "tracking",
  "tag-manager",
  "consent",
  "cookie",
  "cookies",
  "captcha",
  "chat",
  "payment",
  "checkout",
  "ecommerce",
  "carousel",
  "slider",
  "map",
  "maps",
  "icon",
  "icons",
  "animation",
  "video",
  "player",
  "editor",
  "markdown",
  "syntax-highlighting",
  "validation",
  "form",
  "input",
  "dropdown",
  "tooltip",
  "modal",
  "popup",
  "notification",
  "toast",
  "table",
  "datepicker",
  "calendar",
  "upload",
  "dropzone",
  "fingerprint",
  "fingerprinting",
  "feature-flags",
  "experimentation",
  "monitoring",
  "error-tracking",
  "search",
  "autocomplete",
  "framework",
  "ssg",
  "pwa",
  "websocket",
  "graphql",
  "state-management",
  "router",
  "math",
  "mathml",
  "accessibility",
  "a11y",
  "consent-management",
  "livechat",
  "auth",
  "authentication",
  "identity",
  "sso",
  "session",
  "jwt",
  "passwordless",
  "user-management",
];

export const serverLimits = {
  /** Hits kept per server query after the registry's own relevance ranking. */
  perQueryKept: 10,
  /** Weekly downloads a server-side package needs before it is listed. */
  minWeeklyDownloads: 50_000,
  /** Nothing older than this is "the latest technology". */
  maxAgeDays: 1_200,
  /** Server-side packages listed per run; each one needs a human to write the rule. */
  maxCandidates: 24,
  /** Manifests fetched for the server lane, out of the same run budget. */
  maxManifests: 60,
};

/**
 * What a reviewer should probe to turn a server-side package into a rule. The
 * registry cannot prove a backend is running; a header, a cookie or a body can.
 */
export const serverProbes: Record<string, string> = {
  framework: "response headers (X-Powered-By, Server) or a framework-specific cookie",
  server: "the Server header or a vendor response header",
  language: "the Server header or X-Powered-By",
  http: "the Server header or a vendor response header",
  "api-gateway": "a gateway response header, or the body of its 4xx page",
  database: "an error page or an admin endpoint; a database is rarely visible from a page",
  cache: "response headers such as X-Cache, Age, X-Served-By",
  cdn: "a CDN response header or the CNAME of static assets",
  waf: "the blocked-request page or a WAF cookie",
  hosting: "a platform response header (X-Vercel, X-Served-By) or a CNAME",
  paas: "a platform response header or a CNAME on the app host",
  email: "a DNS MX record or a header on mail the product sends",
  auth: "a redirect to the vendor's auth host, or a session cookie",
  monitoring: "a beacon or ingest host loaded by the page",
  graphql: "a POST endpoint or a GraphQL-shaped error body",
  search: "an API host the page queries, or a response header",
  security: "a vendor cookie or a challenge page",
};
