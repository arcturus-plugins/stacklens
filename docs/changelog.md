# Changelog

## 3.5.6 — 2026-12-07

Release readiness: the store would have rejected the build, and the packaging had drifted from the docs.

### Fixed

- **Firefox could not be submitted.** AMO has required `browser_specific_settings.gecko.data_collection_permissions` for every new extension since 2025-11-03; the key was missing, so signing would have failed. StackLens declares `required: ["none"]` — a scan never leaves the browser. `strict_min_version` moves from 128 to 140 because the built-in consent screen only exists from Firefox 140, and the gecko id changes from `stacklens@local` to `stacklens@arcturus.dev` (an id cannot be changed after the first upload).
- **The version had three answers.** `package.json` said 1.2.0, the changelog was at 3.5.5, the README quoted 913 technologies and 342 versionable ones. package.json now carries the changelog's version, and the catalogue numbers (948 technologies, 63 categories, 1917 rules, 388 with a version channel, 364 brand marks) come from `pnpm report`.
- The toolbar action had no `default_icon`, so the button fell back to whatever the browser picked.

### Added

- **A manifest gate.** `scripts/check-manifest.ts`, run by `pnpm test` and CI, reads the built manifests and fails when the version disagrees with `package.json` or the newest changelog heading, when the permission set changes, when the action or icons disappear, when a Firefox id is not a real address, or when the AMO data-collection block is missing. It skips (exit 2) when `.output` has not been built.
- **`scanTab` is covered.** A fake extension API drives the real orchestration: a blocked page returns `restricted` and clears the badge, a normal scan detects, caches and badges, a cached result is reused without re-injecting, and a tab that navigated is rescanned. The platform layer now resolves `chrome`/`browser` per call instead of at import, which is what makes the injection possible.
- **The benchmark is a gate.** `pnpm bench` exits non-zero when `typical` or `script urls only` average more than `BENCH_MAX_MS` (default 150 ms) or `dom only` more than 30 ms. CI sets 300 ms for shared runners.
- **CI** (`.github/workflows/ci.yml`): format, both typechecks, database audit, both builds, tests, benchmark, three zips, uploaded as an artifact.
- `docs/privacy-policy.md` and `docs/store-listing.md`: what is read and what is sent (nothing), permission justifications for both stores, the AMO data-collection answer, and the release checklist. README gains a Releasing section.
- **Monthly rule discovery.** `pnpm rules:monthly` reads jsDelivr's monthly ranking and npm search, keeps only packages that both see real CDN traffic and ship a browser bundle, and appends the ones above the promotion bar to the new `discovered` shard — 12 technologies on the first run (`js-cookie`, `canvas-confetti`, `@clerk/clerk-js`, `intl-tel-input`, `jquery-validation`, …). Marginal candidates land in `docs/rule-candidates.json` for review instead of being written; the pipeline is described in `docs/rules-automation.md`.

### Verified

- 306/306 engine checks, 25/25 manifest checks, audit-db 0 issues (948 technologies, 1917 rules), both `tsc` projects clean, `prettier --check .` clean.
- `pnpm bench`: `typical` 46 ms, `script urls only` 43 ms, `dom only` 0.3 ms — all under the gate.
- Chrome 620 kB / Firefox 620 kB builds; `stacklens-3.5.6-chrome.zip`, `-firefox.zip`, `-sources.zip` regenerated.

## 3.5.5 — 2026-12-07

The `embedded` feature cost 7× on the worst scan shape; this puts it back and fixes what the review found around it.

### Performance

- **Origin lookup moved out of the inner loop.** 3.5.4 asked "is this script the page's own?" inside the `technology × value` loop, so a 300-script page parsed every URL once per technology that had a `scriptSrc` rule — even for technologies with no such rule at all. The per-channel origin arrays are now built once per scan (`scriptSrcOrigins`, `styleSrcOrigins`, `scriptBodyOrigins`, `xhrOrigins`) behind a `Map` memo, and each channel loop is gated on `technology.<channel>.length` first.
- **`hostOf` no longer calls `new URL`.** A host is the text between `//` and the first `/`, `?` or `#`; a regex plus a port strip does the same job. Relative and inline values still return `""`.
- Bench on this machine (`node scripts/run-bench.ts`, 5 runs): `typical` 214 → 50.2 ms avg / 11.4 ms min, `script urls only` 648 → 43.3 ms, `heavy` 2261 → 1281 ms, `dom only` 0.4 → 0.3 ms. `script urls only` still sits above the 3.5.3 baseline of 26.1 ms; a `--cpu-prof` run puts 46 % of self time in `matchValue` and 27 % in GC, i.e. the 936-technology × 300-URL regex pass, not origin work — measuring the origin precompute alone (300 URLs, host + ownership) gives 0.5 ms per scan.

### Fixed

- **`embedded` no longer leaks across pages on one hostname.** `mergeHostnameDetections` compared confidence and version but kept the first `origins`, so a technology seen from a CDN on page A stayed "embedded" after page B proved it from its own markup. The merge now unions `origins` and keeps `embedded` only when both sides are embedded.
- **`readCapped()`** in `bodies.ts` reads through `response.body.getReader()` and calls `reader.cancel()` at 64 KB, so a scan stops the download instead of truncating the string after it.
- **A 5 s budget bounds the whole fetch phase.** Six workers with a 3 s per-request timeout meant 50 dead URLs could hold a scan for ~27 s; workers now stop taking URLs at the deadline and each request's timeout is capped at the time remaining, so the phase cannot outlive 5 s (the page side already caps asset heads at 5 s).
- **Budget is reserved per worker, not billed after the fact.** `spent` was checked before the request, so six workers could each finish with a full 64 KB slice and keep up to 6 × 64 KB past `MAX_TOTAL_SCRIPT_CHARS`; a `grant` is now reserved before fetching and released in `finally`, and the number of body characters kept never exceeds the budget.
- **DOM collection is driven by what the rule database actually asks for.** Every DOM rule in the database is a selector match: 0 `text`, 0 `properties`, 2 `attributes` (`[ng-version]`, `style[data-styled-version]`). `collectDomMatches(request)` now takes `{ selectors, attributes?, properties?, text? }`, reads only whitelisted attributes, traverses text only for text selectors (none today), and wraps getter access in `try/catch` so one throwing accessor cannot drop the whole DOM pass.
- The per-tab script/XHR URL sets are capped at 200 entries; a long-lived SPA never navigates, so navigation was their only reset.
- **URL and hostname memos are separate.** `originOf` and `rawOrigin` shared one `Map`, so a `scriptSrc` value that happens to equal a hostname (a relative `adobedc.net` next to an XHR to `adobedc.net`) was answered from the URL's "same-origin" verdict and the XHR host was silently treated as the page's own. Two maps, one key space each.

### Verified

- 293/293 checks (budget reservation, same-named XHR host, embedded merge, DOM whitelist), audit-db 0 issues (936 technologies, 1881 rules), both `tsc` projects clean, `prettier --check .` clean.
- stitch.google.com under headless Edge after the rebuild: `Angular` (still from `dom:[ng-version]`, version empty), `React` and `Vite` embedded from `app-companion-430619.appspot.com`, `Google Analytics` / `Google Fonts` not embedded. Timings `page 11, main 5, dom 8, cookies 1, scripts 2285, database 151, total 2464`.
- bilibili-shaped fixture still not embedded; Google-shaped fixture still embedded.

## 3.5.4 — 2026-12-07

Embedded technologies are marked as embedded.

### Added

- **`embedded` on every detection**, plus the `origins` behind it. A detection is embedded when nothing on the page itself proves the technology and every clue came from another site's file. The popup shows an `Embedded` chip on those rows, with the host in the tooltip, so an Angular page that loads a React widget no longer looks like it is built with React.
- `PageSignals.scriptOrigins`, one host per `scripts` entry (`""` for inline blocks), so a match inside a fetched body knows which file it came from. `fetchScripts` now returns `{ url, body }` instead of bare text.

### Ownership rule

- A host counts as the page's own when it is the page's host, shares its registrable domain, or serves at least three of the page's own script/stylesheet URLs. The third clause exists for sites like bilibili.com, whose bundles live on `s1.hdslb.com`: a different registrable domain, the same delivery setup. Being generous here only ever suppresses the chip, never invents one.
- Evidence from `js`, `dom`, `headers`, `meta`, `cookies`, `protocol`, `url`, inline scripts and implied technologies always counts as the page's own, so a technology can only be marked embedded when every single clue is foreign.
- `scriptText` (the 4 KB file heads) carries no origin and is treated as own. Conservative on purpose: a missed chip is cheaper than a wrong one.

### Verified

- 281/281 checks, audit-db 0 issues, both builds and zips regenerated.
- stitch.google.com under headless Edge: `Angular` not embedded; `React`, `Vite` and `cdnjs` embedded, all three from `app-companion-430619.appspot.com` — the companion widget, not the page's own stack.
- bilibili-shaped fixture (three bundles on `s1.hdslb.com`) stays not-embedded; a Google-shaped fixture (one script on `www.gstatic.com`) is embedded.

## 3.5.3 — 2026-12-07

`0.0.0` is not a version.

### Fixed

- **Angular reported `v0.0.0`.** Angular's source carries `VERSION.full = "0.0.0-PLACEHOLDER"` and its release script rewrites that string; anything built straight from source keeps `0.0.0`, and that is exactly what Google's internal Angular builds ship. The `[ng-version]` attribute on stitch.google.com reads `ng-version="0.0.0"`, the rule captured it faithfully, and the popup printed it as a release. `normalizeVersion` now rejects `0.0.0` and its `-suffix` forms, so the technology is still detected but no version is claimed. Tests cover both `0.0.0` (no version) and `17.3.0` (unchanged).

### Verified

- 271/271 checks, audit-db 0 issues (936 technologies, 1881 rules), both builds and zips regenerated.
- stitch.google.com, real extension under headless Edge: before the change `Angular "0.0.0"` on `dom:[ng-version]`; after, `Angular ""` on the same signal.

## 3.5.2 — 2026-12-07

One header rule, and the answer to "why does google.com show almost nothing".

### Added

- **Google Web Server** (`server: ^gws$`). Google's own search properties answer with `Server: gws`, `Alt-Svc: h3=":443"`, `P3P: ... g.co/p3phelp` and no `X-Powered-By`; only the server name was missing from the database, so a google.com page reported its protocol but nothing about the origin. Detected on the header channel, no version: Google does not publish one.

### Verified

- 269/269 checks, audit-db 0 issues (936 technologies, 1881 rules).
- End-to-end: a local fixture emitting the exact Google header set (`Server: gws` + `Alt-Svc h3`) detects `Google Web Server` via `headers:server` in the real extension under headless Edge. The live google.com search page could not be used for this check — headless gets the bot wall, which is served by `Server: scaffolding on HTTPServer2`, not `gws`.

### Notes

- What is _not_ detectable on google.com, and why: the frontend is compiled with Google's internal Closure/Wiz toolchain and exposes no framework runtime (no `__VUE__`, no `data-v-app`, no `ng-version`, no React root), and its scripts are same-origin `/_/mss/...` bundles with no banner, so neither framework nor build-tool rules have anything to match. This is an absence of published fingerprints, not a collection gap.
- The `YouTube` card on a Google search page is an embedded player in a video result, not Google's own stack. Detections describe what the page loads, which is also how Wappalyzer models it.

## 3.5.1 — 2026-12-07

Script-body routing fix, core-js versions, and one more Vite signal.

### Fixed

- **Inline scripts never reached the matcher.** The scan assembled signals with `...page` and then set `scripts: <fetched external bodies>`, so the fetched files replaced the inline blocks instead of adding to them. Every `scripts` rule (42 of them) only ever saw external files, and inline-only fingerprints never matched — the visible symptom was bilibili.com reporting webpack but not Vite, with the Vite marker sitting in an inline block the whole time. `scripts` is now `[...page.scripts, ...scriptBodies]`; `scriptText` keeps the 4 KB file heads, because its rules are library banner/version regexes and a banner is always in the first bytes.
- **Core-js version was always empty.** The rule read `__core-js_shared__.version`, a property core-js never sets. The running version lives in `__core-js_shared__.versions`, an array of `{ version, mode, copyright, license, source }` records, and the hyphenated name plus the object-shaped entries meant neither the chain reader nor the array unwrap could reach it. `collectMainWorld` now reads `versions[0].version` into the `runtime` channel, and the rule is `runtime: { "core-js": "" }`.
- The `js: __core-js_shared__.version` rule is gone; `js: __core-js_shared__` still proves presence for pages that load core-js without the store's version list.

### Added

- Vite matches `__vite_is_modern_browser` in script text, the marker `@vitejs/plugin-legacy` emits.

### Verified

- bilibili.com, real extension, headless Edge: 9 detections — Core-js `3.33.3`, Vite (`scripts`), webpack (`scripts`), Vue.js `3.4.29`, Lit/lit-element `4.2.2`, lit-html `3.3.3`, crypto-js, HTTP/2. Phases: page 6 ms, scripts 214 ms, assetHeads 139 ms, analyze 95 ms, total 331 ms.
- A local fixture with only an inline marker is the regression case: it detected nothing for Vite before the routing fix and detects Vite after.

### Changed

- `background.ts` had grown to 370 lines and carried six responsibilities: webRequest listeners, the caches, script fetching, cookies, the scan itself and the badge. The browser-facing pieces now live in `src/background/` (`state`, `network`, `bodies`, `cookies`, `detect`, `badge`, `scan`), and `src/entrypoints/background.ts` is 42 lines of listener wiring and message routing. The engine (`src/engine`) and the collectors (`src/collector`) are untouched, so the "no browser API outside the shell" split still holds. Verified after the move: 9 detections on bilibili.com, 292 ms total, phases page 10 / scripts 195 / assetHeads 179 / analyze 74.

- **Core-js version came from a hardcoded block.** It is now the declared path `js: __core-js_shared__.versions.version`: the chain reader descends arrays, so "version one level down inside an array of objects" needs no code. The `runtime: {"core-js": ""}` rule and the collector's core-js block are gone.
- **The popup could keep showing the previous site.** Two causes. First, `scanTab` answered from the per-tab cache whenever the entry was younger than 30 s, without comparing the document — a tab that navigated from one site to another inside that window reported the old site's technologies. `reusableResult` now requires the cached URL to equal the tab's current URL (`tabs.get`), with tests covering the predicate. Second, the popup scanned once on open and never again, so a popup that stayed open kept its first tab's result; it now follows `tabs.onActivated`, `tabs.onUpdated` (URL change), `windows.onFocusChanged` and `tabs.onRemoved`, and resolves the tab through the last focused normal window so a popup living in its own window still finds the browsed tab (`currentWindow` would point at the popup itself).
- The Vue mount-instance probe became a table (`{ key, paths }` rows) sharing the same path reader, so a future runtime probe is a row rather than a new function. Vue remains the only row: its version lives on a DOM node, not on `window`, which is why it cannot be a plain database path.

### Notes

- webpack and crypto-js still report no version, and this is a real limit rather than a missing rule: webpack's runtime exposes no version at all (`webpackChunk*` is a chunk registry, `__webpack_require__` carries no metadata), and `CryptoJS` has no version property on the object. Both are only versionable from a CDN URL (`webpack@5.91.0`, `crypto-js@4.1.1`) or an unminified banner, which neither page ships.

## 3.5.0 — 2026-12-07

Performance and correctness pass. 256/256 checks pass and both browser builds succeed.

### Fixed

- `boundQuantifiers` escaped `\+` but not `\*`, so an authored `\*` became `\{0,250}` and only matched the literal text `{0,250}`. The rewrite now walks escape boundaries (`/\\.|[/+*]/g`) and leaves `\/`, `\+`, `\*` alone. No current signature uses either escape, so this was a latent correctness bug rather than a live misdetection; the new test locks the behaviour in.
- `matchValue` ran `regex.test` and then `resolveVersion` ran `regex.exec` over the same text. It now execs once and passes the match through.
- DOM element properties were read with `hasOwnProperty`, which skips prototype accessors such as an anchor's `href`. It now uses `in`.
- `networkCache` was not cleared on a main-frame navigation, so script and XHR signals from the previous page could leak into a new document's scan.

### Changed

- **Collectors** — the database has 1879 rules, none of them `text` or `robots` (`text: 0`, `robots: 0`). The visible-text TreeWalker (25 KB, one `getComputedStyle` per text node) and the per-origin robots.txt request are no longer collected. Measured on the 117-site acceptance set, the robots phase averaged 678 ms per scan.
- **Script bodies** — `MAX_SCRIPT_CHARS` 300 KB → 64 KB and `MAX_TOTAL_SCRIPT_CHARS` 2.5 MB → 800 KB; the page side already reads the first 4 KB of each script for banner matching, and only 41 `scripts` and 18 `scriptText` rules read bodies at all.
- **Main world** — `collectWindowGlobals` and `collectRuntimeVersions` merged into `collectMainWorld`, one injection instead of two. The runtime fallback walk is capped at 800 elements.
- **DOM snapshots** — `innerText` (forces layout) replaced with a text-node walk that skips `script`/`style`/`noscript`/`template`, so container text no longer drags script bodies in and no layout is forced.
- **Caches** — `scriptCache`, `hostnameCache` and `resultCache` are bounded (80 / 300 / 30 entries), evicting the oldest insertion.
- **Badge** — skipped entirely when the per-tab count has not changed.
- **Second pass** — scheduled only when the first snapshot saw `readyState !== "complete"` or more network scripts than DOM scripts, instead of unconditionally five seconds after every scan.
- **Popup icons** — the inflated icon map is cached in `localStorage` per extension version, so reopening the popup no longer refetches and re-inflates the 156 KB gzip / 375 KB JSON.
- `src/collector/globals.ts` and `runtime.ts` are replaced by `main.ts`; README and architecture notes follow.

### Tooling

- `tsconfig.scripts.json` was missing `noUncheckedIndexedAccess`, which the root config (`.wxt/tsconfig.json`, the one the editor resolves `scripts/*.ts` against) enables. The editor therefore reported 17 errors that `pnpm typecheck:scripts` could never see. The flag is now set, and every resulting error is fixed rather than suppressed.
- `scripts/lib/args.ts` replaces five copies of the same `argValue` helper (`audit-analysis`, `audit-compare`, `diagnose-misses`, `live-audit`, `snapshot-live`). `argv[at + 1]` is `string | undefined` under strict index access, and narrowing it at the call site never worked; it is narrowed once now.
- `probe-globals`, `snapshot-live`, `verify-live` and `build-tech-icons` lost their unchecked index reads (`match[1]`, `EDGE[0]`, `linear[0]`) that the stricter config surfaced.
- `package.json` gains `typecheck` (root config), `check` (both configs + tests) so the editor and the CLI agree.

## 3.4.0 — 2026-12-06

Source-tree refactor. No rule, behaviour or packaged-output change: the same 935 technologies and 1879 rules load, 250/250 checks pass and `pnpm build` produces the same background bundle. Only import paths moved.

### Structure

- `src/entrypoints/` — the extension shell: background service worker and popup.
- `src/collector/` — the page-side functions, one file per signal family (`page`, `dom`, `main`, `assets`) plus a barrel. Each exported function stays self-contained, as `scripting.executeScript` only serialises the body.
- `src/platform/extension.ts` — the cross-browser API wrapper.
- `src/engine/` — the pure detection engine, split by stage: `patterns` (rule parsing, version normalisation), `build` (database → index), `matching` (one matcher per channel), `resolution` (merge, implies, excludes, requires), `engine` (`analyze` and the collection helpers), `database` (shard merge), `types`, `values`, and `index` as the only public surface.
- `src/signatures/` — the signature library: `index.ts` lists the shards and their merge order, `data/*.json` holds the 17 domain shards. Adding a shard now means touching one manifest instead of rewriting the merge file.

### Changed

- `src/lib/*` and `src/data/*` no longer exist. `@/lib/engine`, `@/lib/database`, `@/lib/types` collapse into `@/engine`; `@/lib/extension` is `@/platform/extension`; the collectors come from `@/collector`.
- The six scripts that read the shard directory (`audit-db`, `check-signatures`, `report`, `build-tech-icons`, `diagnose-misses`, `find-candidates`) now point at `src/signatures/data`; `.prettierignore` and the docs follow.
- `engine/database.ts` reads the shard list from `@/signatures` instead of importing 17 JSON files itself, and stamps `meta.version` from a named constant.
- The engine no longer exports a mutable index cache alongside matching: `getIndex` lives in `build.ts`, `analyze` in `engine.ts`.

## 3.3.0 — 2026-12-06

Domestic frontend coverage, plus the two rule-level gaps the 121-site pass left open. Every rule below was checked against a live page before it was written; nothing was copied from the benchmark.

### Added

- Seven domestic technologies, each with two or more sources and reviewed evidence: **WeUI** (`weui` global, `.weui-cell/.weui-btn`, `weui*.css|js`), **View UI** (`ivu-*` classes, `view-design` stylesheet), **Varlet** (`.var-*`), **Zarm** (`.za-*`), **OpenTiny** (`.tiny-button`), **Umi** (entry chunk `umi.<hash>.js`) and **uni-app** (`uni-app`/`uni-view` elements, `__uniConfig.compilerVersion`, `uni-app.es.*.js`).
- `Dash` in `frontend-longtail.json`: `#react-entry-point`, `window.dash_renderer` and `/_dash-component-suites/` assets.
- Version channel for uni-app (`__uniConfig.compilerVersion`) and Umi's React implication.

### Changed

- React gained `ReactDOM.version` and `react.dev/(errors|links)/` inside fetched script bodies, so bundler-built apps that expose neither `window.React` nor `data-reactroot` can still be recognised.
- Ant Design Vue no longer matches on the `ant-btn` class alone; the selector is now gated on `Vue.js`. A React antd site (pro.ant.design) previously produced a phantom `Vue.js` through its `implies` chain.
- Database 2.4.0: 935 technologies, 1879 rules, 376 with a version channel.

### Verified live

`pnpm audit:live` over weui.io, iviewui.com, varletjs.org, zarm.design, opentiny.design, pro.ant.design, hellouniapp.dcloud.net.cn and dash.plotly.com: all eight new rules fired on their own site, and the phantom Vue.js on pro.ant.design is gone.

### Full regression (121 sites)

Re-ran the acceptance set against database 2.4.0 and compared it with the 3.2.0 baseline:

- 121 sites, 116 with results (microsoft, discuz, moe.gov.cn, airtable and azure failed to load this round), 1484 detections (12.79/site) against 117 / 1513 (12.93/site) before; 178 versioned detections against 188.
- None of the eight new technologies appear in this set, so the change came from page state, not from new rules. The added/removed lists are consent-banner and tag-manager noise (Google Ads, LinkedIn Insight, Bing UET, Meta Pixel, Core-js, webpack), the same pattern recorded in 3.2.0.
- One real correction: gitee.com was reported as `Vue.js` + `Ant Design Vue` in the baseline through the ant- class implication, while the page is actually Next.js — both StackLens and the benchmark now report `React` + `Next.js` there. Both the phantom and its two detections are gone.

## 3.2.0 — 2026-12-06

Live-site acceptance against 121 public sites, with the resulting fixes. Every change below was driven by a measured difference against a real page, not by a rule-count target. No Wappalyzer rule data was read or imported; the baseline was used only as an external benchmark.

### Added

- `signals` on every detection: the page channels that actually matched (`js:jQuery.fn.jquery`, `dom:.swiper`, `headers:alt-svc`, `implies`), so a detection can be justified after the fact and false positives can be attributed.
- Live audit toolchain: `pnpm audit:live` (headless Edge + both extensions over CDP), `audit:analyze`, `audit:diagnose`, `audit:compare`, `snapshot:live`, `probe:globals`, `bench`.
- `tests/sites/live-sites.json`: 121-site acceptance set across ecommerce, enterprise, news, CMS/blog/forum, government, SaaS, education, community, video and developer categories.
- Offline regression replay (`tests/live-regression.test.ts`) over frozen page signals captured by `pnpm snapshot:live`.
- Ten independently researched technologies from the audit's miss list: Adobe Target, Hammer.js, crypto-js, comScore, Parse.ly, Prebid, Quora Pixel, Partytown, Lucide and React Aria.
- Missing channels on existing rules where the page proved the signal: Adobe Analytics (`scripts`, `js:s_c`), Adobe Experience Platform Launch (`js:_satellite`), Tealium (`js:utag`), mParticle, Qualtrics, Alimama, Kaltura, Brightcove, Contentful, Shopify, AdRoll, LinkedIn Insight Tag, cdnjs, Google Fonts (`dom`), Radix UI (`dom`), Tailwind CSS (`css:--tw-`), Swiper (`dom`), Select2, Redux, Pinia, AOS, Parcel, Kasada, PerimeterX, Akamai mPulse, Alibaba Cloud CDN, Amazon Web Services (`scriptSrc`/`scripts`), Sentry (`*.sentry-cdn.com`).
- Version channels verified on live pages: `next.version`, `__core-js_shared__.version`, `style[data-styled-version]`, `adobeDataLayer.version`, `jQuery.migrateVersion` URL `?ver=`, Marketo `munchkin/<n>/`, Astro generator meta, Typecho generator meta.
- Second audit pass, after the first fixes: Envoy now matches `x-envoy-upstream-service-time` and `Server: istio-envoy` (Slack reports `server: Apache`), Plausible matches the self-hosted `window.plausible`, GSAP matches `gsapVersions` (github.com exposes only this form), React Router matches `__reactRouterVersion`, Radix UI matches `--radix-*` CSS variables, Akamai Bot Manager matches the `bm_sv` / `bm_mi` / `ak_bmsc` cookie names, `bm_sv` being the one actually set on nike.com, and Floodlight matches the real `doubleclick.net/activity;src=` counting URL.
- `ScanResult.timings`: per-phase milliseconds (page collection, globals, DOM, scripts, asset heads, robots, `analyze`, merge), so a slow scan says where the time went.

### Changed

- Version extraction: dotted dates are kept, distribution suffixes (`-aem`, `-slim`, `-min`) are dropped, prereleases (`-rc.1`, `-beta`) survive, packed 6+/8+ digit numbers are rejected.
- Varnish no longer reports `1.1` from `Via: 1.1 varnish`; that token is the HTTP version, so a version is only taken from an explicit `varnish-7.1.1` form.
- `excludes` now runs after `implies` to a fixed point, so an implication can no longer resurrect a technology another rule ruled out.
- A bare DOM selector now contributes presence once per technology instead of once per matched node.
- False-positive sources removed: the shared `sc-` selector (Stencil, styled-components), bare `dplayer`, generic `polyfills-legacy` and `/@id/` (Vite), `dataLayer` for Google Analytics, `script[type="application/ld+json"]` (JSON-LD), `data-controller`/`data-action` for Stimulus, `[class*="v-btn"]` for Vuetify, loose `el-*` selectors for Element UI/Plus, `js:analytics` for Segment, `.adsbygoogle` for AdSense, and the `Inter`/`Roboto` font-family entries, which described a typeface rather than a technology.
- `HTTP/3` is detected from `alt-svc: h3` and no longer excludes `HTTP/2`; `Amazon CloudFront` implies `Amazon Web Services`.
- Name equivalences used by the comparison reports moved into `scripts/aliases.mjs` (Bing UET↔Microsoft Advertising, Snapchat Pixel↔Snap Pixel, LinkedIn Insight↔Insight Tag, Google Identity↔Google Sign-in, Cloudflare Web Analytics↔Browser Insights, Reddit Pixel↔Reddit Ads, and others), so vendor spellings stop being counted as misses or false positives.
- Asset-head fetches now carry a 2.5 s per-request deadline and a 5 s batch budget, and same-origin assets are fetched first. An embedded third-party script that never answered could previously stretch a scan into the tens of seconds.
- Four benchmark differences were rejected after checking the page itself: the whole `.doubleclick.net` domain is not Floodlight, an empty `window.angular` is not AngularJS, `_.VERSION` does not distinguish lodash from Underscore, and `BOOMR` alone is Boomerang rather than Akamai mPulse. Recorded in `docs/false-positive-cases.md` §7.
- Database 2.3.0: 927 technologies, 1836 rules, 172 with a version channel.

## 3.1.0 — 2026-12-06

Independent fingerprint coverage, evidence channels and version arbitration. No GPL data or code was imported.

### Added

- HTML comment (`comments`) and cached same-host `robots.txt` (`robots`) evidence channels, bringing the engine to 18 signal types.
- Version evidence records on every detection: source channel, value and confidence; conflicts are resolved by evidence priority (`runtime` > `js` > script/style bodies > resource URLs > headers/meta) instead of arrival order.
- `RuleEvidence` metadata (`author`, `created`, `license`, `verification`, positive/negative samples) alongside `sources`.
- Eight independently researched technologies: gRPC-Web, October CMS, Pendo, Statuspage, OpenStreetMap, Elastic APM, Instana and PagerDuty; existing Datadog RUM, LaunchDarkly and Ruby on Rails entries were enriched and narrowed.
- `pnpm updates` development-only upstream watcher and `pnpm licenses` dependency licence generator.
- `docs/fingerprint-stats.md` with rule totals, version channels, verification status and per-category coverage.
- Reproducible page-signal fixtures for Vue, React, Angular, Next.js, Nuxt, WordPress, Nginx, Apache, Spring Boot, Laravel and CDN analytics.

### Changed

- `normalizeVersion` now rejects plain words, dates and long numeric hashes instead of presenting them as versions.
- Next.js now implies React; Nuxt now implies Vue.js.
- Database upgraded to 2.2.0: 913 technologies, 1714 rules, 342 with a version channel.

## 3.0.2 — 2026-12-06

Version recovery for libraries whose version never reaches the DOM.

### Added

- `collectAssetHeads` reads the first 4 KB of up to 14 stylesheets and 18 scripts from the page and feeds them to the engine as `styleText` / `scriptText` signals.
- Banner rules for AngularJS (`@license AngularJS v1.3.20`), Fork Awesome, Vue, React, jQuery, jQuery UI, Moment.js, Bootstrap, Font Awesome, Bulma, Swiper, Axios, GSAP, Chart.js, Leaflet, D3.js, Popper, Modernizr, Slick, Owl Carousel and Lodash.
- `AngularJS` is now its own entry (`angular` global, `ng-app`), while `Angular` only matches 2+ through `ng-version` or `@angular/core`, so the two no longer collapse into one another.

### Changed

- A stylesheet banner carries lower confidence than a script banner, so a CDN stylesheet one release behind no longer wins the tie.
- `ExtJS` no longer matches the plain substring `extjs`, which used to fire on hosts such as `nextjs.org`.
- An explicit refresh drops the 24-hour per-hostname accumulation before merging, so a rescan shows the live page instead of yesterday's evidence.
- Extension version 1.1.0, so updated builds replace cached ones.

### Verification

- `pnpm test`: 68 checks pass, including the banner, AngularJS/Angular split and stale-CSS cases.
- `pnpm run audit`: 0 issues.
- Against the local Syncthing UI, which previously reported six technologies with no versions, the popup now reports jQuery 3.7.1, jQuery UI 1.14.1, Moment.js 2.19.4, Bootstrap 3.4.1, AngularJS 1.3.20 and Fork Awesome 1.2.0.

## 3.0.1 — 2026-12-06

Maintenance process for the signature database. No fingerprint data was imported from another project.

### Added

- `docs/signature-contribution.md`: evidence requirements, generic-pattern ban, domain ownership checks, deduplication rules, dependency semantics and an incremental maintenance loop.
- `sources?: string[]` on technology definitions, validated as http(s) URLs by `pnpm run audit`.
- `scripts/check-signatures.mjs`: rejects new contributions with fewer than two sources, no strong signal or a pattern already claimed by another technology.
- `scripts/find-candidates.mjs`: turns captured page signals into a queue of unrepresented hosts, globals, headers and cookies for verification.
- `pnpm candidates` command; `pnpm run audit` now runs both audit scripts.

### Changed

- Merged the duplicate "Hotwire Turbo" entry into the existing "Turbo" technology, which already used the same `Turbo` global. Count is now 905.
- Added `sources` to Petite Vue and Turbo as the first evidence-backed entries.

## 3.0.0 — 2026-12-06

Coverage and collection parity work. All new signatures were written independently from vendor documentation, public loader domains and observed markup; no third-party fingerprint data was imported.

### Added

- **134 technologies** (772 → 906) in three new sections: `growth.json` (analytics, ads, consent, support, monitoring), `cms-plugins.json` (CMS plugins and themes with `requires` gating) and `frontend-longtail.json` (build tools, UI kits, media, CDN and infrastructure).
- Sixteen signal types: `text`, `css` and `xhr` were added to the engine and the collector.
- Detailed DOM rules now support `properties` read from inside the page, and every matching node is inspected instead of only the first one.
- Full cookie store via `chrome.cookies.getAll`, including HttpOnly cookies; GA4 random suffixes are normalized to `_ga_*`.
- External script bodies are fetched in the background (up to 50 scripts, 300k characters each, 2.5M total) and matched as `scripts` signals.
- `requires` and `requiresCategory` conditional rules.
- Pattern annotations `\;version:\1`, `\;confidence:N` and ternary version templates.
- A second scan five seconds after the first, plus per-hostname detection accumulation (24 h) so evidence from other pages of the same site is retained.
- Cookie store, script URL and XHR hostname collection in the background worker.

### Changed

- The refresh action now forces a new scan; opening the popup reuses a result younger than thirty seconds.
- Version ties are broken by the confidence of the rule that produced the version, so a library banner outranks a stale CDN path.

### Verification

- `pnpm test`: 68 checks pass.
- `pnpm run audit`: 906 technologies, 1696 rules, 0 issues.
- `pnpm build`: Chrome MV3 build succeeds.

## 2.1.0 — 2026-12-06

Database expansion, version capture and a quality gate. The detection engine, the popup and the collection pipeline are unchanged.

### Added

- **361 technologies** (411 → 772) and **22 categories** (41 → 63).
- **Seven new sections**: `frontend2.json`, `libs2.json`, `servers2.json`, `infra2.json`, `media.json`, `security.json`, `apps.json`, `ops.json`.
- Vue Router, React Router and TanStack Router; Pinia, Vuex, Redux, React Redux, MobX, Zustand, Jotai, Recoil, RxJS.
- TanStack Query, SWR, Apollo Client, urql, Relay.
- qiankun, single-spa, wujie, micro-app, Module Federation, icestark, Garfish.
- Layui, Layer, AntV G2 / G6, Kendo UI, DevExpress, ExtJS, Dojo, EasyUI, zTree, DataTables, PhotoSwipe, lightGallery, Fancybox, toastr, Choices.js, Tippy.js, Chartist.
- Mantine, Carbon, Blueprint, Ionic, Framework7, Onsen UI, Shoelace, AdminLTE, CoreUI, Nebular, Clarity, Vaadin, GWT, PrimeFaces, JSF, ZK, OpenUI5, Syncfusion, Wijmo, Pico CSS.
- Plotly, Bokeh, C3, amCharts, FusionCharts, AnyChart, ZingChart, Billboard, Recharts, Victory, Nivo, Visx.
- Ramda, Immutable, Immer, Luxon, Numeral, accounting.js, validator.js, markdown-it, Mermaid, p5.js, Fabric, Konva, PixiJS, Babylon.js, Matter.js, Howler, Tone, PDF.js, jsPDF, SheetJS, PapaParse, JSZip, FileSaver, Uppy, Inputmask, Cleave, AutoNumeric, Glide, Embla, Keen Slider, AOS, WOW, Locomotive Scroll, Lenis, ScrollMagic, Ace.
- TongWeb, Apusic, BES, InforSuite, Undertow, Resin, Cowboy, Deno, MinIO, CouchDB, PostgREST, Spring Boot header, Shiro, Sa-Token, ThinkPHP header, Nacos, JeecgBoot.
- Weaver e-cology / e-office, Seeyon A8, Landray EKP, Tongda OA, Wanhu OA, Kingdee EAS / K3 Cloud, Yonyou NC / U8 Cloud, FineReport, FineBI, Smartbi, Forguncy, Jiandaoyun, Mingdao, H3Yun, Aliwork Yida.
- WeCom, DingTalk and Feishu SDKs; Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS, Qiniu, Upyun, Baidu BOS, Volcengine; Alibaba Cloud CDN, Azure Front Door, Google Cloud CDN, KeyCDN, StackPath, Edgio, ChinaCache, Wangsu, Yunjiasu, Jiasule, 360 Website Guard, Anquanbao.
- Aliplayer, TCPlayer, XGPlayer, flv.js, DPlayer, ArtPlayer, Vidyard, Brightcove, Kaltura, Agora, TRTC, Aliyun RTS, NetEase NIM, Easemob, RongCloud, ZEGO, Janus.
- AMap, Baidu Map, Tencent Map, Tianditu, Cesium, OpenLayers, ArcGIS, SuperMap.
- wangEditor, UEditor, KindEditor, Simditor, Froala, Tiptap, Slate, Lexical, Editor.js, Summernote.
- Confluence, SharePoint, Notion, Yuque, Shimo, Tencent Docs, WPS Docs, ONLYOFFICE, Collabora.
- Solr, Hasura, GraphQL, Kong, APISIX, Tyk, SockJS, STOMP, Pusher, Ably, Centrifugo.
- Imperva, Akamai Bot Manager, Cloudflare Bot Management, DataDome, HUMAN, Kasada, Sucuri, Alibaba Cloud WAF, BT WAF, Geetest, Dingxiang, Alibaba / Tencent captcha, Shumei, Keycloak, CAS, Authing, Entra ID, Google Identity, WeChat / Weibo / QQ / DingTalk login, SuperTokens, Logto, Casdoor.
- Adobe Analytics, Adobe Launch, Tealium, mParticle, RudderStack, PostHog, Snowplow, Ensighten, Bing UET, Application Insights, Lucky Orange, Qualtrics, SurveyMonkey, Ocean Engine, Tencent Ads, Alimama, Baidu Union and 25 marketing / support / commerce SDKs.
- Jenkins, GitLab, Gitea, Grafana, Kibana, Zabbix, phpMyAdmin, Adminer, Nextcloud, ownCloud, Nexus, Harbor.

### Version capture

- Explicit version rules: **44 → 146**; technologies with a version channel: **44 → 296**.
- Added `pkg@x.y.z` and `pkg/x.y.z` capture for 95 script and stylesheet rules across the framework, UI and library families.
- Fixed three rules whose `version` index pointed at a capture group that did not exist (TYPO3, PrestaShop, InforSuite, Cowboy).
- VuePress now captures `generator: VuePress v2.x`, Aliplayer captures `prismplayer/<version>`, Cesium captures `cesium@<version>`, Bootstrap captures `bootstrap/<version>`.

### Fixed

- Django no longer matches on `X-Frame-Options: DENY`.
- Magento no longer matches on `/static/version` or `requirejs/require`.
- VuePress no longer matches on `/assets/js/` or `.navbar`.
- Layer, Apache Solr, C3.js and OpenLayers no longer use substrings that appear in unrelated file names.
- `AOS` was defined twice; the duplicate was removed.
- Categories `devtools`, `low-code`, `bi`, `chart`, `animation`, `design-system`, `router`, `state`, `data-fetching`, `micro-frontend`, `pwa`, `rich-text`, `live`, `gis`, `collab`, `graphql`, `api-gateway`, `websocket`, `waf`, `captcha`, `erp`, `oa` added.

### Tooling

- `pnpm audit` — schema, regex, capture-group, duplicate and dangling-reference checks (0 issues).
- `pnpm test` — 39 engine regression checks covering every signal type, implications, merging and version normalisation.
- `pnpm report` — regenerates `docs/technology-catalog.md` and `docs/coverage-report.md`.
- `pnpm verify` — scans 26 live pages and prints the detections plus timings.
- `HTTP/3` now excludes `HTTP/2`.

### Documentation

- `docs/technology-catalog.md`, `docs/coverage-report.md`, `docs/fingerprint-sources.md`, `docs/version-coverage.md`, `docs/unverified-rules.md`, `docs/false-positive-cases.md`, this changelog.
- README updated to the new counts, section list and script list.

## Brand marks in the popup

- Every detected technology now carries its product mark instead of a two-letter tile.
- `scripts/build-tech-icons.mjs` maps the 772 signature names onto the 3,476 glyphs of `simple-icons` (dev-only dependency), resolving aliases such as `Nuxt` → `nuxtdotjs` or `Tailwind CSS` → `tailwindcss`.
- 345 signatures resolve to a mark; the remaining 427 (Highcharts, Quill, TinyMCE, Plyr, KaTeX, OneTrust, Tencent products…) are not part of `simple-icons` and keep a neutral monogram tile. Aliases that pointed at the wrong brand (`Element UI` → `Element`, `Riot` → `Riot Games`, `Moment.js` → `Momenteo`) were removed rather than guessed.
- Near-white brand colours (Babel, esbuild, Pinia) are darkened only enough to stay legible on the white tile; every other colour is the official `hex` shipped by `simple-icons`.
- The map is `{name: [path, hex]}` serialised as 375 kB of JSON and stored gzipped at `public/tech-icons.json.gz` (146 kB). The popup inflates it with the native `DecompressionStream` on open and falls back to monograms if inflating fails — no request ever leaves the extension package.
- `simple-icons` is CC0 1.0; the marks themselves stay trademarks of their owners and are used to identify the detected product only.

## shadcn-era popup

- The popup was rebuilt on the shadcn/ui zinc palette: `#FFFFFF` canvas, `#09090B` ink, `#18181B` primary, `#F4F4F5` muted/secondary, `#E4E4E7` hairlines, 4/6/8 px radii and 13/12 px type.
- `style.css` `@theme` now exposes the semantic set (`background`, `foreground`, `card`, `muted`, `muted-foreground`, `secondary`, `accent`, `border`, `input`, `ring`, `primary`, `primary-foreground`, `emerald`, `danger`) so components read like shadcn primitives without a `cn()` helper or `cva` variants.
- Layout: sticky brand bar with the geometric mark on a black tile, muted page strip with host, shield and mono count pill, `h-9` search field with an inline icon, rectangular filter chips (active = solid black), bordered group cards whose rows are separated by hairlines, and a right-aligned bordered copy button.
- `TechRow` renders version as a bordered mono badge, or an outlined `—` when the version is unknown; the confidence figure only appears below 100%.
- Empty, no-match, error and skeleton states were restyled to the same card language; the settings button from the mock was intentionally left out because the extension has no settings surface.

## Leaner chrome, animated

- Removed the URL line from the page strip and dropped the search field entirely; the strip now carries host, secure badge and the mono result count, and the tab strip underneath is the only filter.
- `StackToolbar` became `CategoryTabs`: it watches the active category and scrolls the strip so the selected tab is centred, maps vertical wheel gestures to horizontal scrolling, and gives each tab a spring `whileTap`.
- Group headers no longer show a count chip.
- Animations come from `motion-v` (the Vue port of Motion, which is what animate-ui builds on): groups spring in with a short stagger, the accordion body animates `height`/`opacity`, the chevron springs through 180°, rows slide in with a per-row delay, the result count pops, and empty/error cards scale into view.
- `StatusPanel` lost its `no-match` variant because without a search field a scan can no longer be filtered down to zero results.

## Address strip merged into the header

- `SiteSummary` is gone. The host, its secure badge and the result count now live in `AppHeader`, replacing the "Tech stack inspector" tagline: brand tile, then `StackLens` over a mono hostname with the emerald shield, then the count pill and the rescan button on the right.
- The popup lost one whole 48 px band and the header stays at 60 px; long hostnames truncate inside the flex column while the count and rescan keep their width.
- The header count pill is now `h-8` like the rescan button, so the two sit on the same baseline.
