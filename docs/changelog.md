# Changelog

## 3.4.0 — 2026-12-06

Source-tree refactor. No rule, behaviour or packaged-output change: the same 935 technologies and 1879 rules load, 250/250 checks pass and `pnpm build` produces the same background bundle. Only import paths moved.

### Structure

- `src/entrypoints/` — the extension shell: background service worker and popup.
- `src/collector/` — the page-side functions, one file per signal family (`page`, `dom`, `globals`, `runtime`, `assets`) plus a barrel. Each exported function stays self-contained, as `scripting.executeScript` only serialises the body.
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
