# StackLens

A browser extension that identifies the technologies behind the page you are looking at — frameworks, CMS, CDN, servers, analytics, libraries — and reports their version numbers when the page exposes them.

Everything runs locally: the signature database is bundled with the extension, the page is inspected in place, and no request ever leaves the browser.

## Features

- Detect technologies from a wide set of signal types: URL, transport protocol, response headers, browser cookies, meta tags, script URLs, stylesheet URLs, inline and external script bodies, stylesheet and script banner text, CSSOM rules, XHR hostnames, window globals, mounted app instances and DOM shape.
- Report versions extracted from the same signals, e.g. `Vue.js 3.4.29`, `WordPress 7.1`, `jQuery 4.1.0`, `PHP 8.4.28`.
- Group results by category and show a confidence value when a match is inferred rather than observed.
- Show a count badge on the toolbar icon for every tab that has been scanned.
- Copy the full result list as plain text.

There are no links out, no remote lookups, no accounts and no settings page.

## Install

Build first (see below), then load the unpacked folder:

- Chrome / Edge: `chrome://extensions` → enable Developer mode → _Load unpacked_ → select `.output/chrome-mv3`.
- Firefox 128+: `about:debugging#/runtime/this-firefox` → _Load Temporary Add-on_ → select `.output/firefox-mv3/manifest.json`.

Packaged builds are produced with `pnpm zip` and `pnpm zip:firefox`.

## Usage

Click the toolbar icon. The active tab is scanned immediately; the refresh button rescans after the page finishes loading or after a navigation.

| State                   | Meaning                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------- |
| Grouped list            | Matches found, newest first per category                                            |
| No fingerprints matched | The page loaded but exposes nothing recognizable                                    |
| Page not accessible     | Browser-internal pages (`chrome://`, `about:`, extension pages) cannot be inspected |

## How it works

1. The background worker keeps the main-frame response headers of each tab, captured through `webRequest.onHeadersReceived` and cached for ten minutes. It also records script URLs and XHR hostnames from completed requests.
2. On request it reads the full cookie store through the extension API, fetches external script bodies in the background, and injects small functions into the tab with `scripting.executeScript`:
   - an isolated-world collector for URL, meta tags, page cookies, script and stylesheet URLs, inline scripts, CSSOM rules and HTML comments,
   - an asset reader that pulls the first 4 KB of up to 14 stylesheets and 18 scripts, so library banners such as `Bootstrap v3.4.1` still yield a version after the build is minified,
   - one `world: 'MAIN'` reader that walks every dotted path the database declares (`jQuery.fn.jquery`, `__core-js_shared__.versions.version`, …), descending arrays on the way and naming no technology of its own, plus a small table of element-level probes for mounted app instances,
   - an isolated-world DOM snapshot covering every match of the selectors referenced by the database, plus the attribute values the database actually reads — the shard carries 190 DOM rules and all but two are selector matches (`[ng-version]`, `style[data-styled-version]`), so text and property traversal only runs when a shard asks for it.
3. The engine evaluates the database against those signals — `scripts` rules read both the inline blocks and the fetched files, `scriptText` rules read the 4 KB file heads — applies `excludes`, `implies` and `requires` (implication and exclusion run to a fixed point, so an implication cannot resurrect a technology another rule ruled out), resolves versions from capture groups and returns grouped detections with the channels that matched (`signals`). When two rules report a version of the same length, the more confident one wins, so a script banner beats a stylesheet that lags a release behind.
4. A second pass five seconds later runs only when the first snapshot caught a document that was still loading or scripts that were still arriving; detections are accumulated per hostname so evidence seen on another page of the same site is kept. A manual refresh clears that accumulation first.
5. Each detection carries the hosts its evidence came from. When nothing on the page itself proves a technology and every clue came from another site's file, the detection is marked `embedded` and the popup labels it — an Angular app loading a React widget off a third-party CDN shows React, but not as its own stack. A host counts as the page's own when it is the page's host, shares its registrable domain, or serves at least three of the page's own assets (bilibili.com ships its bundles from `s1.hdslb.com`).

No content script stays resident, so idle tabs cost nothing. The database defines no `text` or `robots` rules, so neither the visible-text walk nor the robots.txt request is collected: both probes were removed rather than left to run against an empty rule set.

## Signature format

Signatures live in `src/signatures/data/*.json` and are split by domain — `frontend`, `frontend2`, `frontend-cn`, `frontend-longtail`, `libs2`, `platforms`, `servers`, `servers2`, `infra2`, `media`, `security`, `apps`, `ops`, `services`, `growth`, `cms-plugins`, `observed-additions`, `discovered`. `src/signatures/index.ts` lists the shards and the order they load in; they are merged once at import, and a name defined twice keeps the first definition. `discovered` loads last and is the only shard the monthly script writes to.

```json
{
  "name": "WordPress",
  "categories": ["cms"],
  "meta": {
    "generator": { "pattern": "^WordPress ?([\\d.]+)?", "version": 1 }
  },
  "scriptSrc": ["/wp-(?:content|includes)/"],
  "headers": { "x-pingback": "/xmlrpc\\.php$" },
  "implies": ["PHP", "MySQL"]
}
```

- A rule is either a pattern string or `{ "pattern": "...", "version": 1, "confidence": 100 }`.
- `version` is the index of the capture group that holds the version; it is validated before it is shown (`^[A-Za-z0-9._-]+$`, at most 15 characters, numeric versions below 10000).
- `implies` marks technologies that come with this one; they are reported with a confidence of 90.
- `excludes` drops technologies that cannot coexist with this one.
- `dom` rules accept `{ "selector": "...", "exists": true }`, `attributes`, `properties` or `text`.
- `js` rules take a list of property paths to read from `window`.
- `text`, `css` and `xhr` match visible page text, CSSOM rule text and XHR hostnames.
- `requires` hides a technology unless another technology (or one from `requiresCategory`) is also detected.
- Patterns may carry `\;version:\1` and `\;confidence:80` annotations; version templates also support `\;version:\1?beta:stable`.

The database currently holds 936 technologies across 63 categories, 1881 rules, and 376 of them can report a version. Those numbers are generated by `pnpm report`; see `docs/technology-catalog.md` and `docs/coverage-report.md`. Adding an entry is enough — there is no build step for the database.

## Development

```bash
pnpm install
pnpm dev            # Chrome, with HMR
pnpm dev:firefox
pnpm build
pnpm zip            # Chrome package
pnpm zip:firefox
pnpm icons          # regenerate PNG icons from assets/icon.png
pnpm tech-icons     # rebuild public/tech-icons.json.gz from simple-icons
pnpm test           # engine regression tests
pnpm audit          # schema, regex, evidence and duplicate checks on the database
pnpm candidates <signals.json>  # find unrepresented hosts/globals from a real scan
pnpm updates        # development-only upstream version candidates
pnpm licenses       # regenerate the direct-dependency licence list
pnpm report         # regenerate catalogues, coverage and fingerprint statistics
pnpm verify         # scan a set of live pages and print what matched
pnpm audit:live     # run the 121-site acceptance audit (headless Edge + Wappalyzer baseline)
pnpm audit:analyze  # build docs/live-audit-report.md and the difference JSON from a run
pnpm audit:diagnose # classify every miss by root cause from a run
pnpm audit:compare  # compare two runs to see what a fix changed
pnpm audit:merge    # stitch several partial runs into one complete run
pnpm snapshot:live  # freeze page signals into tests/fixtures/live-snapshots.json
pnpm probe:globals <url...>  # inspect window globals/attributes on real pages (evidence gathering)
pnpm bench          # in-process engine benchmark on typical and heavy signal sets
pnpm manifest       # check .output/*/manifest.json against package.json and store rules
pnpm check:release  # build both browsers, test, gate the benchmark, produce every zip
```

Which script to run, when, what it reads and writes, and what it needs installed: [docs/scripts-guide.md](docs/scripts-guide.md). The short version is that only `test`, `run audit`, `report`, `tech-icons` and `rules:monthly` belong to the everyday loop; the `audit:*` and `snapshot:*` group is a one-off acceptance pipeline.

## Releasing

`pnpm check:release` is the whole gate: build Chrome and Firefox, run the test suite plus `manifest`, fail when `typical`, `script urls only` or `dom only` exceed the benchmark ceiling (`BENCH_MAX_MS`, default 150 ms), then write the three zips. CI runs the same steps in `.github/workflows/ci.yml`.

The manifests are part of the contract, not an afterthought. `scripts/check-manifest.ts` fails when the built `version` differs from `package.json` or from the newest `docs/changelog.md` heading, when the permission set changes, or when the Firefox block loses `browser_specific_settings.gecko.data_collection_permissions` — every new AMO submission since 2025-11-03 must declare whether it collects data, and StackLens declares `none` because a scan never leaves the browser. `strict_min_version` is 140 for the same reason: the built-in consent screen only exists from 140.

Store copy, permission justifications and the release checklist live in [docs/store-listing.md](docs/store-listing.md); the privacy policy is [docs/privacy-policy.md](docs/privacy-policy.md).

### Firefox self-distribution (unlisted)

Release and Beta Firefox only install Mozilla-signed add-ons. To distribute StackLens yourself without a public AMO listing, submit the build through AMO's **unlisted** channel: it passes automated validation and is signed automatically, but is never browsable or installable from the store. `pnpm sign:firefox` runs `web-ext sign` against `.output/firefox-mv3`, uploads the sources archive, and writes the signed `.xpi` to `.output/signing/`. AMO API credentials are read from the `WEB_EXT_API_KEY` (JWT issuer) and `WEB_EXT_API_SECRET` (JWT secret) environment variables — create them in the AMO developer hub and never commit them. The first submission registers the gecko id `stacklens@arcturus.dev`; every later unlisted upload must bump the version. No `update_url` is set: staying offline means updates are installed by hand, not fetched from a server.

Signature contributions follow [docs/signature-contribution.md](docs/signature-contribution.md): every new technology carries `sources` and evidence metadata, weak signals need a vendor-specific anchor or a `requires` gate, and duplicate signals are merged into the existing entry instead of creating a second technology. `pnpm candidates` turns a real scan into a queue of unrepresented hosts, globals, headers and cookies; each candidate still needs evidence before it becomes a rule. `pnpm rules:monthly` covers the other direction: it lists the response headers and cookies no rule reads on real sites (`docs/signal-gaps.md`), reads jsDelivr's monthly ranking and npm search — a browser lane that keeps only packages with real CDN traffic and a browser bundle, plus a server lane that queues backends, databases, CDNs and WAFs for a human to write the header, cookie or meta rule — and appends the browser candidates above the promotion bar to the `discovered` shard ([docs/rules-automation.md](docs/rules-automation.md)). See [docs/fingerprint-stats.md](docs/fingerprint-stats.md) for coverage and verification counts and [docs/licenses.md](docs/licenses.md) for dependency licences.

Built with WXT, Vue 3, Tailwind CSS 4 and pnpm. Victor Mono is bundled as a subsetted WOFF2 for the monospace figures.

The popup follows the shadcn/ui zinc palette — white canvas, `#18181B` primary, `#E4E4E7` hairlines, 8 px cards, mono badges — implemented with plain Tailwind utilities (no `cn`, no `cva`) and split into one component per band of the layout. Motion comes from `motion-v`: spring accordions, staggered row entrances and tap feedback on the category tabs.

Each technology row shows the brand mark of the detected product, taken from [simple-icons](https://simpleicons.org) (CC0 1.0). The marks remain trademarks of their owners and are used only to identify the scanned product. 364 of the 948 signatures have a mark; the rest fall back to a neutral monogram tile. The whole icon map (392 kB) is stored gzipped as `public/tech-icons.json.gz` (153 kB) and inflated in the popup with `DecompressionStream`, so no network request is made.

## Layout

```
assets/icon.png              source icon (cropped, transparent corners)
public/fonts/                subsetted Victor Mono + its OFL licence
public/icon/                 generated PNG icons (toolbar and popup header)
public/tech-icons.json.gz    brand marks for the popup, gzipped

src/entrypoints/             the extension shell
  background.ts                listener wiring and message routing only
  popup/                       popup shell (App.vue) and its components
    components/AppHeader.vue     extension brand icon, host, secure badge, count and rescan
    components/CategoryTabs.vue  auto-scrolling category tabs
    components/TechGroup.vue     spring-animated collapsible group
    components/TechRow.vue       one technology, its categories and version
    components/TechIcon.vue      brand mark, or a monogram tile when none exists
    components/StatusPanel.vue   loading, empty and error states
    components/AppFooter.vue     scan status, rule count and copy action
    presentation.ts              group icons and monograms
    tech-icons.ts                lazily inflates the brand mark map

src/collector/               page-side collectors, injected per scan
  page.ts                      URL, meta, cookies, scripts, CSS rules, comments
  dom.ts                       snapshots for every selector the database asks for
  main.ts                      dotted global paths from the database, plus the runtime probe table
  index.ts                     public surface

src/background/              service-worker pieces behind src/entrypoints/background.ts
  state.ts                     per-tab caches, TTLs, budgets, bounded maps
  network.ts                   webRequest listeners for headers, scripts and XHR hosts
  bodies.ts                    external script bodies under the fetch budgets
  heads.ts                     first 4 KB of stylesheets and scripts, fetched in the worker
  cookies.ts                   document cookies merged with the extension store
  detect.ts                    header lookup and per-hostname accumulation
  badge.ts                     toolbar badge writes
  scan.ts                      one scan: inject, collect, analyze, merge, rescan decision

src/platform/extension.ts    cross-browser API wrapper (Chrome callbacks, Firefox promises)

src/engine/                  pure detection engine, no browser access
  engine.ts                    analyze() plus the selector/global collection helpers
  build.ts                     compiles the database into the runtime index
  patterns.ts                  rule parsing, version normalisation and extraction
  matching.ts                  one matcher per signal shape
  resolution.ts                merge, implies, excludes, requires
  database.ts                  merges the shards, stamps the version
  types.ts                     shared types
  values.ts                    small shape helpers
  index.ts                     public surface

src/signatures/              the signature library
  index.ts                     shard manifest and merge order
  data/*.json                  one JSON file per domain, no logic
```

![Popup](docs/preview.png)

## Licence

GPL-3.0-or-later — see [LICENSE](LICENSE). You may redistribute and modify StackLens, including forked and republished builds, only under the GNU General Public License: if you ship a modified version, its source has to stay available under the same licence. The signature database is original work released under the same terms: no rule was copied from another fingerprint project, only written from vendor documentation, published headers, package metadata and direct observation of live pages. Bundled assets keep their own licences — simple-icons is CC0 1.0, the Victor Mono subset is SIL OFL 1.1 ([`public/fonts/OFL.txt`](public/fonts/OFL.txt), shipped alongside the `.woff2` in the build), and the dependency set is listed in [docs/licenses.md](docs/licenses.md). Every dependency is GPL-compatible, so the licensing change carries over to the built extension. Bundled assets keep their own licences — simple-icons is CC0 1.0, the Victor Mono subset is SIL OFL 1.1 ([`public/fonts/OFL.txt`](public/fonts/OFL.txt), shipped alongside the `.woff2` in the build), and the dependency set is listed in [docs/licenses.md](docs/licenses.md).
