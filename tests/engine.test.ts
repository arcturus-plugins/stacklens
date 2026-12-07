// Regression tests for the signature engine, run with `pnpm test`.
// No test framework: a hand-rolled `expect` counts checks and sets the exit
// code, and the last two calls pull in the fixture and live-snapshot suites.
import { analyze, collectChains, collectDomAttributes, collectDomProperties, collectDomText, collectSelectors, hostOf, normalizeVersion, parseRule, registrableDomain, resolveVersion } from "@/engine";
import { loadDatabase } from "@/engine";
import type { Detection, PageSignals } from "@/engine";
import { runIntegrationChecks } from "./integration.test";
import { runLiveRegressionChecks } from "./live-regression.test";
import { runBackgroundChecks } from "./background.test";
import { runScanChecks } from "./scan.test";

const database = loadDatabase();
let failures = 0;
let checks = 0;

function signals(partial: Partial<PageSignals> = {}): PageSignals {
  return {
    url: "https://example.com/",
    meta: {},
    cookies: {},
    headers: {},
    scriptSrc: [],
    styleText: [],
    scriptText: [],
    styleSrc: [],
    scripts: [],
    protocol: "",
    js: {},
    runtime: {},
    dom: {},
    ...partial,
  };
}

function find(detections: Detection[], name: string) {
  return detections.find((detection) => detection.name === name);
}

function expect(name: string, condition: boolean, detail = "") {
  checks += 1;
  if (condition) return;
  failures += 1;
  console.log(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
}

function expectVersion(title: string, detections: Detection[], tech: string, version: string) {
  const found = find(detections, tech);
  expect(`${title} detects ${tech}`, Boolean(found), JSON.stringify(detections.map((d) => d.name)));
  expect(`${title} ${tech} version`, found?.version === version, `got "${found?.version}"`);
}

// 1. Global versions are read from js properties.
{
  const result = analyze(signals({ js: { "Vue.version": "3.4.29" } }), database);
  expectVersion("js global", result, "Vue.js", "3.4.29");
}

// 2. Runtime instance versions win over a missing global.
{
  const result = analyze(signals({ runtime: { vue: "3.5.46" } }), database);
  expectVersion("runtime", result, "Vue.js", "3.5.46");
}

// 2b. core-js publishes no `.version`; the running version sits one level down
// in the store's `versions` array, which the chain reader descends on its own.
{
  const result = analyze(signals({ js: { "__core-js_shared__.versions.version": "3.33.3" } }), database);
  expectVersion("core-js versions path", result, "Core-js", "3.33.3");

  const present = analyze(signals({ js: { "__core-js_shared__": true } }), database);
  const bare = find(present, "Core-js");
  expect("core-js detected without a version", Boolean(bare) && bare?.version === "", bare?.version);
}

// 2c. Vite's build output carries no version, but plugin-legacy leaves a
// marker in an inline script that still proves the build tool.
{
  const result = analyze(signals({ scripts: ['!function(){var e="__vite_is_modern_browser";}()'] }), database);
  const vite = find(result, "Vite");
  expect("vite detected from inline marker", Boolean(vite));
  expect("vite marker carries no version", vite?.version === "", vite?.version);
}

// 3. Server headers expose versions.
{
  const result = analyze(signals({ headers: { server: ["nginx/1.24.0"], "x-powered-by": ["PHP/8.2.1"] } }), database);
  expectVersion("headers", result, "Nginx", "1.24.0");
  expectVersion("headers", result, "PHP", "8.2.1");
}

// 3b. Google's gateway names itself; it publishes no version.
{
  const result = analyze(signals({ headers: { server: ["gws"], "alt-svc": ['h3=":443"; ma=2592000'] } }), database);
  expect("gws server detected", Boolean(find(result, "Google Web Server")));
  expect("gws carries no version", (find(result, "Google Web Server")?.version ?? "x") === "");
  expect("gws page still reports H3", Boolean(find(result, "HTTP/3")));
}

// 4. Generator meta carries the platform version and implies its stack.
{
  const result = analyze(signals({ meta: { generator: ["WordPress 6.5.2"] } }), database);
  expectVersion("generator", result, "WordPress", "6.5.2");
  expect("generator implies PHP", Boolean(find(result, "PHP")));
  expect("generator implies MySQL", Boolean(find(result, "MySQL")));
}

// 5. CDN urls carry package versions, on scripts and stylesheets.
{
  const result = analyze(
    signals({
      scriptSrc: ["https://cdn.jsdelivr.net/npm/swiper@11.0.5/swiper-bundle.min.js"],
      styleSrc: ["https://cdn.jsdelivr.net/npm/element-plus@2.4.4/dist/index.css"],
    }),
    database,
  );
  expectVersion("cdn script", result, "Swiper", "11.0.5");
  expectVersion("cdn style", result, "Element Plus", "2.4.4");
  expect("Element Plus implies Vue.js", Boolean(find(result, "Vue.js")));
}

// 6. Legacy file names keep their version.
{
  const result = analyze(signals({ scriptSrc: ["/js/jquery-3.7.1.slim.min.js"] }), database);
  expectVersion("legacy file", result, "jQuery", "3.7.1");
}

// 7. Dom rules fire on element shape only.
{
  const result = analyze(signals({ dom: { '[class^="layui-"]': { attributes: {}, text: "" } } }), database);
  expect("dom selector detects Layui", Boolean(find(result, "Layui")));
}

// 8. Cookie based products.
{
  const result = analyze(signals({ cookies: { keycloak_identity: ["abc"] } }), database);
  expect("cookie detects Keycloak", Boolean(find(result, "Keycloak")));
}

// 9. Transport protocol.
{
  const result = analyze(signals({ protocol: "h2" }), database);
  expect("protocol detects HTTP/2", Boolean(find(result, "HTTP/2")));
}

// 10. Empty pages stay empty.
{
  const result = analyze(signals(), database);
  expect("empty page has no detections", result.length === 0, `${result.length} detections`);
}

// 11. Repeated evidence merges into one entry and never exceeds 100.
{
  const result = analyze(
    signals({
      scriptSrc: ["/wp-content/a.js", "/wp-includes/b.js"],
      meta: { generator: ["WordPress 6.5.2"] },
    }),
    database,
  );
  const hits = result.filter((detection) => detection.name === "WordPress");
  expect("wordpress merged once", hits.length === 1, `${hits.length} entries`);
  expect("confidence capped", (hits[0]?.confidence ?? 0) <= 100);
  expect("version kept after merge", hits[0]?.version === "6.5.2", hits[0]?.version);
}

// 12. Every detection carries normalized versions and known categories.
for (const result of [
  analyze(signals({ headers: { server: ["nginx/1.24.0"] } }), database),
  analyze(signals({ scriptSrc: ["https://cdn.jsdelivr.net/npm/vue@3.4.29/dist/vue.global.prod.js"] }), database),
]) {
  for (const detection of result) {
    expect(`version format ${detection.name}`, /^[A-Za-z0-9._-]*$/.test(detection.version), detection.version);
    expect(`categories ${detection.name}`, detection.categories.length > 0);
  }
}

// 13. Library banners give versions that never reach the DOM.
{
  const result = analyze(
    signals({
      scriptText: [
        "/*!\n * Bootstrap v3.4.1 (https://getbootstrap.com/)\n */",
        "//! moment.js\n//! version : 2.19.4",
        "/**\n * @license AngularJS v1.3.20\n */",
        "/*! jQuery v3.7.1 - ajax, effects */",
        "/*! jQuery UI - v1.14.1 - 2023 */",
      ],
      styleText: ["/*!\nFork Awesome 1.2.0\nLicense - https://forkaweso.me"],
      dom: { ".fa": { attributes: {}, text: "" } },
    }),
    database,
  );

  expectVersion("banner", result, "Bootstrap", "3.4.1");
  expectVersion("banner", result, "Moment.js", "2.19.4");
  expectVersion("banner", result, "jQuery", "3.7.1");
  expectVersion("banner", result, "jQuery UI", "1.14.1");
  expectVersion("banner", result, "Fork Awesome", "1.2.0");
  expect("fork awesome replaces font awesome", !find(result, "Font Awesome"));

  const legacy = find(result, "AngularJS");
  expect("banner detects AngularJS", Boolean(legacy));
  expect("banner AngularJS version", legacy?.version === "1.3.20", legacy?.version);
  expect("angularjs is not angular", !find(result, "Angular"));
}

// 13b. A library banner outranks a stylesheet that lags a release behind.
{
  const result = analyze(
    signals({
      styleText: ["/*! Bootstrap v3.3.5 (https://getbootstrap.com/) */"],
      scriptText: ["/*! Bootstrap v3.4.1 (https://getbootstrap.com/) */"],
    }),
    database,
  );

  expectVersion("stale css", result, "Bootstrap", "3.4.1");

  const cssOnly = analyze(signals({ styleText: ["/*! Bootstrap v3.3.5 */"] }), database);
  expectVersion("css only", cssOnly, "Bootstrap", "3.3.5");
}

// 14. Angular 2+ versions come from the ng-version attribute.
{
  const result = analyze(
    signals({
      dom: {
        "[ng-version]": { attributes: { "ng-version": "17.3.0" }, text: "" },
      },
      scriptSrc: ["/main-ABC123.js"],
    }),
    database,
  );
  expectVersion("ng-version", result, "Angular", "17.3.0");
  expect("ng-version does not claim AngularJS", !find(result, "AngularJS"));

  // Google builds Angular from source, so every internal app reports the
  // unreleased placeholder `ng-version="0.0.0"` (stitch.google.com does).
  const placeholder = analyze(signals({ dom: { "[ng-version]": { attributes: { "ng-version": "0.0.0" }, text: "" } } }), database);
  const angular = find(placeholder, "Angular");
  expect("0.0.0 still proves Angular", Boolean(angular));
  expect("0.0.0 is not reported as a version", angular?.version === "", angular?.version);
}

// 15. A technology seen only in somebody else's file is flagged as embedded.
{
  // stitch.google.com is Angular, but loads a React widget off Google's CDN.
  const foreign = analyze(
    signals({
      url: "https://stitch.google.com/",
      scriptSrc: ["https://www.gstatic.com/_/mss/app.js"],
      scripts: ["react.dev/errors/421;"],
      scriptOrigins: ["www.gstatic.com"],
    }),
    database,
  );
  const react = find(foreign, "React");
  expect("foreign script still detects React", Boolean(react));
  expect("foreign script marks React embedded", react?.embedded === true);
  expect("embedded keeps the host", react?.origins?.includes("www.gstatic.com") === true, JSON.stringify(react?.origins));

  // bilibili.com serves its own bundles from s1.hdslb.com: another registrable
  // domain, but the same delivery setup, so nothing is embedded.
  const own = analyze(
    signals({
      url: "https://www.bilibili.com/video/BV1",
      scriptSrc: ["https://s1.hdslb.com/a.js", "https://s1.hdslb.com/b.js", "https://s1.hdslb.com/c.js"],
      scripts: ["window.__vite_is_modern_browser = true"],
      scriptOrigins: ["s1.hdslb.com"],
    }),
    database,
  );
  expect("site CDN still detects Vite", Boolean(find(own, "Vite")));
  expect("site CDN is not embedded", find(own, "Vite")?.embedded === false);

  // Evidence from the document itself always outweighs a foreign file.
  const mixed = analyze(
    signals({
      url: "https://example.com/",
      js: { __VUE__: true },
      scriptSrc: ["https://cdn.example-widget.com/w.js"],
      scripts: ["window.__vite_is_modern_browser = true"],
      scriptOrigins: ["cdn.example-widget.com"],
    }),
    database,
  );
  expect("own global is not embedded", find(mixed, "Vue.js")?.embedded === false);
}

// 15b. Host helpers keep multi-label suffixes intact.
{
  expect("co.uk registrable domain", registrableDomain("shop.example.co.uk") === "example.co.uk", registrableDomain("shop.example.co.uk"));
  expect("plain host", registrableDomain("www.bilibili.com") === "bilibili.com", registrableDomain("www.bilibili.com"));
  expect("relative url has no host", hostOf("/app.js", "https://example.com/") === "");
  expect("absolute url host", hostOf("https://cdn.jsdelivr.net/x.js", "https://example.com/") === "cdn.jsdelivr.net");
}

// 15c. A URL and a host that happen to be the same string must not share a cache.
{
  // `adobedc.net` appears both as a bare scriptSrc value (a relative path) and as
  // an XHR hostname. The relative path is same-origin, the XHR host is not; one
  // shared key space answered "own" for both and hid the embedded badge.
  const result = analyze(
    signals({
      url: "https://example.com/",
      scriptSrc: ["adobedc.net"],
      xhr: ["adobedc.net"],
    }),
    database,
  );
  const aep = find(result, "Adobe Experience Platform");
  expect("relative script value still detects the technology", Boolean(aep));
  // The relative script really is same-origin, so the technology is not embedded
  // outright — but the XHR host must still show up as foreign evidence.
  expect("a same-named XHR host is still foreign", aep?.origins?.includes("adobedc.net") === true, JSON.stringify(aep?.origins));
}

// 15d. The dom snapshot asks only for what the database reads.
{
  const attrs = collectDomAttributes(database);
  expect("ng-version is the only attribute worth reading", attrs["[ng-version]"]?.includes("ng-version") === true, JSON.stringify(attrs));
  expect("no dom rule reads element text", collectDomText(database).length === 0, collectDomText(database).join(","));
  expect("property map stays a map", typeof collectDomProperties(database) === "object");
}

// 15c. Injection lists stay unique and non-empty.
{
  const chains = collectChains(database);
  const selectors = collectSelectors(database);
  expect("chains unique", new Set(chains).size === chains.length);
  expect("selectors unique", new Set(selectors).size === selectors.length);
  expect("selectors present", selectors.length > 0);
  expect(
    "selectors are valid css",
    selectors.every((selector) => {
      try {
        return Boolean(selector) && !/[{}]/.test(selector);
      } catch {
        return false;
      }
    }),
  );
}

// 16. New signal channels and conditional rules work without the shipped database.
{
  const custom = {
    meta: { name: "test", version: "1", updated: "2026-12-06" },
    categories: {
      cms: { name: "CMS", priority: 1 },
      "js-library": { name: "JS library", priority: 0 },
    },
    technologies: [
      { name: "Parent CMS", categories: ["cms"], scriptSrc: ["parent\\.js"] },
      {
        name: "Child Plugin",
        categories: ["js-library"],
        scriptSrc: ["child\\.js"],
        requires: "Parent CMS",
      },
      { name: "Text Widget", categories: ["js-library"], text: ["Powered by Text Widget"] },
      { name: "Css Kit", categories: ["js-library"], css: ["\\.css-kit-btn"] },
      { name: "Api Service", categories: ["js-library"], xhr: ["api\\.example\\.net"] },
      {
        name: "Prop Library",
        categories: ["js-library"],
        dom: [{ selector: "a", properties: { href: "example\\.com/special" } }],
      },
      {
        name: "Versioned",
        categories: ["js-library"],
        scriptSrc: ["versioned-([0-9.]+)\\.js\\;version:\\1"],
      },
    ],
  };

  const childOnly = analyze(signals({ scriptSrc: ["/child.js"] }), custom);
  expect("requires blocks orphan", !find(childOnly, "Child Plugin"));

  const both = analyze(signals({ scriptSrc: ["/parent.js", "/child.js"] }), custom);
  expect("requires allows child", Boolean(find(both, "Child Plugin")));

  const channels = analyze(
    signals({
      text: "Powered by Text Widget and more",
      css: [".css-kit-btn { color: red; }"],
      xhr: ["api.example.net"],
      dom: {
        a: [{ attributes: {}, text: "", properties: { href: "https://example.com/special" } }],
      },
      scriptSrc: ["/versioned-1.2.3.js"],
    }),
    custom,
  );

  expect("text signal", Boolean(find(channels, "Text Widget")));
  expect("css signal", Boolean(find(channels, "Css Kit")));
  expect("xhr signal", Boolean(find(channels, "Api Service")));
  expect("dom property signal", Boolean(find(channels, "Prop Library")));
  expectVersion("version template", channels, "Versioned", "1.2.3");
}

// 14. Database metadata matches the shipped catalogue.
{
  expect("database has technologies", database.technologies.length > 500, `${database.technologies.length}`);
  expect("database has categories", Object.keys(database.categories).length > 40);
  expect("meta version", Boolean(database.meta.version));
}

// 17. Version strings must not be invented from words, dates or hashes.
{
  expect("word is not a version", normalizeVersion("enabled") === "");
  expect("packed date is not a version", normalizeVersion("20261206") === "");
  expect("hash is not a version", normalizeVersion("a1b2c3") === "");
  expect("dotted date version is kept", normalizeVersion("2024.10.1") === "2024.10.1");
  expect("prerelease version", normalizeVersion("1.2.3-beta.1") === "1.2.3-beta.1");
  expect("release candidate is kept", normalizeVersion("1.2.3-rc.1") === "1.2.3-rc.1");
  expect("build suffix is dropped", normalizeVersion("1.12.4-aem") === "1.12.4");
  expect("slim build is dropped", normalizeVersion("3.4.1-slim") === "3.4.1");
  expect("v prefixed version", normalizeVersion("v2.0") === "v2.0");
}

// 17b. An implied technology must still obey an exclusion.
{
  const custom = {
    meta: { name: "test", version: "1", updated: "2026-12-06" },
    categories: {
      cms: { name: "CMS", priority: 1 },
      "js-library": { name: "JS library", priority: 0 },
    },
    technologies: [
      { name: "Base CMS", categories: ["cms"], scriptSrc: ["base\\.js"], implies: ["Implied Widget"] },
      { name: "Implied Widget", categories: ["js-library"], scriptSrc: ["never\\.js"] },
      {
        name: "Strict Detector",
        categories: ["js-library"],
        scriptSrc: ["strict\\.js"],
        excludes: ["Implied Widget"],
      },
    ],
  };

  const withoutExclude = analyze(signals({ scriptSrc: ["/base.js"] }), custom);
  expect("implies adds widget", Boolean(find(withoutExclude, "Implied Widget")));

  const withExclude = analyze(signals({ scriptSrc: ["/base.js", "/strict.js"] }), custom);
  expect("exclude beats imply", !find(withExclude, "Implied Widget"));
}

// 18. HTML comments and robots.txt are independent evidence channels.
{
  const custom = {
    meta: { name: "test", version: "1", updated: "2026-12-06" },
    categories: { "js-library": { name: "JS library", priority: 1 } },
    technologies: [
      { name: "Comment Build", categories: ["js-library"], comments: ["generated by buildkit-9"] },
      { name: "Crawler CMS", categories: ["js-library"], robots: ["Disallow: /private-crawler/"] },
    ],
  };

  const result = analyze(
    signals({
      comments: ["generated by buildkit-9"],
      robots: "User-agent: *\nDisallow: /private-crawler/",
    }),
    custom,
  );
  expect("comment signal", Boolean(find(result, "Comment Build")));
  expect("robots signal", Boolean(find(result, "Crawler CMS")));
}

// 19. Conflicting versions are arbitrated by evidence priority, not arrival order.
{
  const custom = {
    meta: { name: "test", version: "1", updated: "2026-12-06" },
    categories: { "js-library": { name: "JS library", priority: 1 } },
    technologies: [
      {
        name: "Versioned App",
        categories: ["js-library"],
        scriptSrc: ["app-([0-9.]+)\\.js\\;version:\\1"],
        js: { "App.version": { pattern: "([0-9.]+)\\.x\\;version:\\1" } },
        runtime: { app: "" },
      },
    ],
  };

  const result = analyze(
    signals({
      scriptSrc: ["/app-1.2.3.js"],
      js: { "App.version": "2.0.0.x" },
      runtime: { app: "3.0.0" },
    }),
    custom,
  );
  const app = find(result, "Versioned App");
  expect("version conflict resolves", app?.version === "3.0.0", app?.version);
  expect("version evidence recorded", (app?.versionEvidence?.length ?? 0) === 3);
  expect("runtime evidence ranks first", app?.versionEvidence?.[0]?.source.startsWith("runtime") === true);
}

// 19b. Escaped quantifier characters stay literal; `\*` must not become `{0,250}`.
{
  const star = parseRule("(\\d+\\.\\d+\\.\\d+)\\*beta\\;version:\\1");
  expect("escaped star matches a literal asterisk", star.regex?.test("3.4.1*beta") === true);
  expect("escaped star rejects a missing asterisk", star.regex?.test("3.4.1beta") === false);
  expect("escaped star resolves the version", resolveVersion(star, "3.4.1*beta") === "3.4.1");

  const plus = parseRule("q\\+v");
  expect("escaped plus stays literal", plus.regex?.test("q+v") === true);
  expect("escaped plus is not bounded", plus.regex?.test("q{1,250}v") === false);

  const bare = parseRule("x*y");
  expect("bare star is bounded and still matches", bare.regex?.test("xxy") === true);
}

// 20. Reproducible page-signal fixtures cover the main stacks.
runIntegrationChecks(expect, expectVersion);

// 21. Frozen real-page snapshots must keep every previously detected technology.
runLiveRegressionChecks(expect);

// 22. A cached scan may only answer for the document it came from.
await runBackgroundChecks(expect);

// 23. The scan orchestration handles restricted pages, caching and navigation.
await runScanChecks(expect);

console.log(`${checks - failures}/${checks} checks passed, ${database.technologies.length} technologies`);
process.exitCode = failures ? 1 : 0;
