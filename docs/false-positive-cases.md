# False positive cases

Every entry below was observed during a live run (`pnpm verify`, or the 121-site `pnpm audit:live` acceptance pass) and records what was changed.

## 0. Live acceptance pass (121 sites, 2026-12-06)

These were found by comparing StackLens against Wappalyzer on real pages and then attributing each difference to a matching channel.

| #    | Technology                  | Page                                                                      | Signal that fired                             | Why it was wrong                                                                        | Fix                                                                                                   |
| ---- | --------------------------- | ------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 0.1  | JSON-LD                     | 58 sites                                                                  | `script[type="application/ld+json"]`          | structured data is a format, not a technology; almost every modern page emits it        | entry removed from the database                                                                       |
| 0.2  | Stencil                     | nike, samsung, salesforce, cisco, intel, bbc, wired, un.org, mailchimp    | `dom: [class*="sc-"]`                         | `sc-` is also styled-components' generated class prefix                                 | shared selector removed; Stencil now needs `@stencil/core` in a script URL                            |
| 0.3  | styled-components           | samsung, salesforce, cisco, intel, techcrunch, un.org, hubspot, mailchimp | same shared `sc-` selector                    | same collision, mirrored                                                                | selector removed; real signal is `style[data-styled-version]`, which also returns the version         |
| 0.4  | DPlayer                     | salesforce.com                                                            | bare `dplayer` literal                        | matched the substring inside unrelated bundles                                          | narrowed to `dplayer.min.js` / `dplayer.org`                                                          |
| 0.5  | Vite                        | salesforce.com, others                                                    | `polyfills-legacy`, `/@id/`                   | emitted by other bundlers and by hand-written polyfill loaders                          | both removed; Vite now needs `/@vite/client`, `__vite__mapDeps` or a `vite@x.y.z` URL                 |
| 0.6  | Google Analytics            | many                                                                      | `js: dataLayer`                               | `dataLayer` is a GTM container convention, present without GA                           | removed; GA now needs `gtag`/`ga` globals, `_ga` cookies or a GA-owned script host                    |
| 0.7  | Stimulus                    | 9 sites                                                                   | `[data-controller]`, `[data-action]`          | plain data attributes used by unrelated micro-frameworks                                | narrowed to `[data-action*="->"]`                                                                     |
| 0.8  | Vuetify                     | nike and others                                                           | `[class*="v-btn"]`                            | `v-` prefix collides with other UI kits                                                 | narrowed to `.v-application` / `.v-application--wrap`                                                 |
| 0.9  | Element UI / Element Plus   | 7 sites                                                                   | `[class*="el-button"]`                        | `el-` prefix is not unique                                                              | narrowed to `.el-form-item` / `.el-table__body` / `.el-overlay`, plus `--el-*` CSS variables for Plus |
| 0.10 | Segment                     | 3 sites                                                                   | `js: analytics`                               | `window.analytics` is a common app-level global                                         | narrowed to `analytics.identify` / `analytics.track`                                                  |
| 0.11 | Google AdSense              | 13 sites                                                                  | `dom: .adsbygoogle`                           | ad slots exist on pages whose ad script never loads                                     | DOM selector removed; needs `pagead2.googlesyndication.com` or an inline `adsbygoogle` push           |
| 0.12 | Inter, Roboto               | 14 sites                                                                  | `font-family: Inter/Roboto` in CSS            | a typeface is not a technology                                                          | both entries removed                                                                                  |
| 0.13 | Tealium iQ                  | 5 sites                                                                   | duplicate entry for Tealium                   | same product under two names, counted twice                                             | merged into `Tealium`                                                                                 |
| 0.14 | HTTP/2                      | 106 sites                                                                 | `protocol: h2` while the page negotiated `h3` | the transport was mis-reported and `HTTP/3` excluded it                                 | `HTTP/3` now matches `alt-svc: h3` and no longer excludes `HTTP/2`                                    |
| 0.15 | Vue.js (via Ant Design Vue) | pro.ant.design, gitee.com                                                 | `dom: [class*="ant-btn"]` → `implies: Vue.js` | antd (React) and ant-design-vue share the `ant-` prefix, so a React app reported Vue.js | Ant Design Vue's selector is gated on `Vue.js`; the implication was removed                           |

Case 0.15 detail: gitee.com is a Next.js app (React + Next.js, which the benchmark confirms), yet the baseline reported `Vue.js` and `Ant Design Vue` there purely through the ant- class prefix. Gating the selector on an independent `Vue.js` detection removes both detections, and that is the correct outcome — the two detections were the false positive, not a coverage loss. An `excludes: ["React"]` variant was tried first and rejected: the engine dropped `React` instead of the Vue entry, which made the phantom worse on both sites.

## 1. `Django` on nextjs.org

- **Signal**: `X-Frame-Options: DENY` was listed as a Django header.
- **Why it was wrong**: any hardened server sets that header. nextjs.org is served by Vercel, not Django.
- **Fix**: the header rule was removed. Django is now recognised only by the `csrftoken` cookie, which is far more specific.
- **Result after fix**: nextjs.org reports `Next.js, Vercel` only.

## 2. `Magento` on aliyun.com

- **Signal**: the script path `/static/version` and `requirejs/require`.
- **Why it was wrong**: Alibaba Cloud serves combo bundles such as `code.combo/aliyun/.../requirejs/require.js`, which is not Magento.
- **Fix**: the rules were narrowed to `mage/cookies` and `mage/translate`, the two paths Magento's own JS loader emits. The `form_key` cookie rule was kept.
- **Result after fix**: aliyun.com reports `Alibaba Cloud WAF, React` only.

## 3. `VuePress` on tencent.com

- **Signal**: `/assets/js/` plus the generic `.navbar` class.
- **Why it was wrong**: every static site has `/assets/js/` and a navbar. tencent.com is WordPress.
- **Fix**: both rules were removed; VuePress now requires the `generator` meta tag, and its version is captured from `VuePress v2.0.0-rc.x`.

## 4. `WordPress` on tencent.com (verified true positive)

- **Signal**: `/wp-content/` and `/wp-includes/` assets plus `jquery-migrate`.
- **Decision**: kept. The page really is served by WordPress with WPML and UberMenu, so the implied `PHP` and `MySQL` detections are also correct. Recorded here because it looks like a false positive at first glance.

## 5. `Magento`-style generic paths rejected at design time

These never shipped, listed to document the boundary:

- `[class*="n-button"]` — matched any Naive UI site and also Bootstrap-based pages; removed because it turned wordpress.org into a Naive UI site.
- `[class*="p-button"]` — PrimeVue / PrimeNG are indistinguishable by class prefix alone.
- `[class*="language-"]` — used by Prism, highlight.js and many hand-written snippets.
- `.material-icons` — fired for Materialize CSS sites that never load the icon font.
- `.grid-container`, `.callout`, `.ui.container`, `.ui.button`, `.pa3`, `.f4`, `.sr` — Foundation, Semantic UI, Tachyons and ScrollReveal class names that appear in unrelated templates.
- `Server: cloudflare` + `cf-cache-status` — proved "Cloudflare" and nothing more; the derived `Cloudflare Pages` entry was removed.

## 6. Residual risks that are accepted on purpose

| Risk                      | Example                                                                    | Mitigation                                                                            |
| ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Vendor overlap            | `Cloudflare` and `Cloudflare Bot Management` both match a bot-managed site | Both are true; the second one only fires on `__cf_bm` / `cf_clearance`                |
| Implied stacks            | WordPress implies PHP and MySQL                                            | Intended, confidence is capped at 90                                                  |
| Console-only paths        | `/nacos/`, `/rabbitmq/`, `/solr/`                                          | Only fire when the console itself is open                                             |
| CDN asset reuse           | a page including a third-party `wp-content` stylesheet                     | Accepted: the extension reports what the page loads                                   |
| Short generic paths       | `_layouts/`, `/wui/`, `gia/` style prefixes                                | Kept only where no better signal exists; each is listed in `docs/unverified-rules.md` |
| Version from an asset URL | `element-plus@2.4.4` stylesheet on a site running 2.5 internals            | The URL is the page's own evidence; no guessing involved                              |

## 7. Differences that turned out to be Wappalyzer's own error

The brief says the benchmark must not be treated as ground truth. These are the cases where the evidence pointed the other way, so StackLens deliberately does **not** match it.

| Technology             | Benchmark sites                              | What the page actually loads                                                                                                                                                                                                                                  | Decision                                                                                                                                                                 |
| ---------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| DoubleClick Floodlight | techcrunch, cloudflare, cnn, nytimes, … (12) | `ad.doubleclick.net/ccm/s/collect` (Google Ads conversion), `googleads.g.doubleclick.net/pagead/viewthroughconversion`, `stats.g.doubleclick.net/g/collect` (GA4), `securepubads.g.doubleclick.net/.../gpt` (Ad Manager). None of these is a Floodlight call. | Widened only to `doubleclick.net/activity[;?]`, the real Floodlight counting URL observed on nike.com. The whole `.doubleclick.net` domain is not treated as Floodlight. |
| AngularJS              | medium, npmjs, v2ex, phpbb                   | `window.angular` exists but is an empty object with zero own keys and no `angular.version`                                                                                                                                                                    | Still requires `angular.version.full` or an `ng-*` DOM attribute. A placeholder object is not evidence.                                                                  |
| Underscore.js          | pages that actually run lodash               | `_.VERSION` is shared by Underscore and lodash; the "4.17.21" reported is lodash's release number                                                                                                                                                             | Version still read from `_.VERSION`, but the entry is not widened to a bare `_`, which would simply rename lodash pages.                                                 |
| Akamai mPulse          | nike                                         | `BOOMR.version` and `BOOMR_API_key` are present while `BOOMR.plugins.MPULSE` is absent — that is plain Boomerang                                                                                                                                              | Not added. mPulse stays on `go-mpulse.net` assets; Boomerang is detected separately.                                                                                     |

The reverse case matters too. Akamai Bot Manager was reported on five sites by cookie while the benchmark's own match strings were empty. A cookie dump on nike.com showed `bm_sv`, not the `_abck` / `bm_sz` pair the rule expected, so the rule was widened to the names actually observed rather than to the benchmark's verdict.
