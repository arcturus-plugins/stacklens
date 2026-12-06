# Fingerprint sources and licensing

No signature data was copied from another fingerprint project. Every rule in `src/signatures/data` was written for this extension from vendor documentation, published response headers, package registry metadata and direct observation of live pages. That keeps the database free of inherited licence obligations.

## Reference projects reviewed, not imported

| Project                  | Licence    | What it was used for                                                                                                    |
| ------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| HTTPArchive / wappalyzer | GPL-3.0    | Category taxonomy and rule-shape ideas only. No JSON, field names, patterns or technology descriptions were copied.     |
| enthec / webappanalyzer  | GPL-3.0    | Checked which technology families exist in the wild. No data imported.                                                  |
| WhatWeb                  | GPL-2.0    | Confirmed that header and cookie fingerprints are the reliable part of a server-side scan. No Ruby rule files imported. |
| retire.js                | Apache-2.0 | Confirmed the version-in-filename conventions used by CDN hosted libraries. No signature database imported.             |

Because the first two are GPL-3.0 and the third GPL-2.0, redistributing their data inside this MIT-style extension would force the whole work under GPL. All three were therefore treated as read-only research, and their fingerprints were re-derived independently.

## Rules added in 3.0.0

The `growth.json`, `cms-plugins.json` and `frontend-longtail.json` sections follow the same standard. Their evidence comes from vendor-documented loader domains and script paths, public JavaScript globals, published response headers and the layout conventions of the products themselves:

- **Growth and operations** — public loader endpoints and documented JS globals of analytics, consent, chat, support, monitoring and advertising products.
- **CMS plugins** — the `wp-content/plugins/<slug>/` directory layout each plugin ships, plus documented plugin globals; every rule is gated by `requires: WordPress` (or its parent product) so a shared path cannot fire on an unrelated site.
- **Frontend and infrastructure** — documented build artifacts (`/@vite/client`, `__webpack_require__`), public library globals, CSS conventions and vendor-specific response headers.

Overlapping names with the earlier sections were removed mechanically before merge, and `pnpm run audit` checks all `requires` and `requiresCategory` references.

## Primary sources used per section

- **Framework and library versions** — npm registry metadata and the versioned URL scheme used by jsDelivr, unpkg and cdnjs (`pkg@1.2.3`, `pkg/1.2.3/...`), plus the globals each library documents (`Vue.version`, `jQuery.fn.jquery`, `React.version`, `Highcharts.version`, …).
- **Server and language headers** — the header formats published by each project (`Server: nginx/1.24.0`, `X-Powered-By: PHP/8.2.1`, `X-Jenkins`, `kbn-version`, `X-Drupal-Cache`).
- **CMS and platforms** — the `generator` meta tag format each product emits, its admin asset paths, and its session cookie names.
- **Chinese enterprise software** — product manuals for TongWeb, Apusic, BES, InforSuite, Weaver e-cology, Seeyon A8, Landray EKP, Kingdee EAS / K3 Cloud, Yonyou NC / U8 Cloud, FineReport, FineBI, Smartbi, Forguncy, Jiandaoyun, Mingdao, H3Yun and Aliwork Yida, which document the context paths and cookies listed in `servers2.json`.
- **CDN, WAF and infrastructure** — vendor documentation of the headers they inject (`X-Swift-CacheTime` for Alibaba Cloud CDN, `X-Azure-Ref` for Front Door, `X-KPSDK-CT` for Kasada, `acw_tc` for Alibaba Cloud WAF, …).
- **Analytics, marketing and support SaaS** — the documented loader domains of each product.

## Rule writing standard

1. A rule must be specific enough that a different product cannot plausibly produce the same string.
2. Generic class names, single English words, cache-busting query strings and build hashes are never used as evidence.
3. Where a product only exposes a weak signal (a shared cookie name, a common path), the rule is either dropped or kept with an explicit `confidence` below 100.
4. A technology that cannot be observed from the browser at all is listed in `docs/unverified-rules.md` instead of being given an invented fingerprint.

## Database licence

The signature database in `src/signatures/data/*.json` is original work distributed with the extension under the MIT licence. No third-party fingerprint dataset is bundled.
