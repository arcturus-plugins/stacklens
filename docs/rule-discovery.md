# Monthly rule discovery report

Generated: 2026-12-07T14:16:21.406Z
Candidate queue: 2026-12-07T14:13:48.196Z
Scanned: 28 browser queries and 25 server queries · 73 packages the library does not cover · 53 with a usable browser bundle

The `discovered` shard holds 12 entries and would grow to 24. A package already recorded in `scripts/rules/decisions.json` is never proposed again, so a second run in the same month writes nothing.

## Would be written to discovered.json (12)

Dry run (no --apply): nothing in the table below has been saved yet.

| Technology | npm package | Monthly CDN hits | Weekly downloads | Category | Version |
| --- | --- | --- | --- | --- | --- |
| FingerprintJS | `@fingerprintjs/fingerprintjs` | 363M | 3,068k | security | 5.3.0 |
| Altcha | `altcha` | 135.6M | 407k | security | 3.8.0 |
| Vue Tel Input | `vue-tel-input` | 361.8M | 412k | ui | 9.9.2 |
| Launchdarkly JS Client SDK | `launchdarkly-js-client-sdk` | 21M | 3,810k | analytics | 3.9.7 |
| Vanilla Cookieconsent | `vanilla-cookieconsent` | 23.9M | 843k | consent | 3.3.1 |
| Country Flag Icons | `country-flag-icons` | 15M | 7,745k | icon | 1.6.20 |
| React Markdown | `react-markdown` | 12.5M | 64,978k | ui | 10.1.0 |
| Icons Material | `@mui/icons-material` | 6.4M | 11,382k | icon | 9.6.0 |
| D3 Ease | `d3-ease` | 3.5M | 107,514k | animation | 3.0.2 |
| D3 Transition | `d3-transition` | 3.6M | 61,249k | animation | 3.0.2 |
| Adyen Web | `@adyen/adyen-web` | 4.5M | 902k | payment | 6.49.0 |
| Embla Carousel Autoplay | `embla-carousel-autoplay` | 6.1M | 4,781k | ui | 8.6.0 |

## Needs review (28)

Below the promotion bar, in conflict with an existing rule, or missing a source. Each one needs a human decision before it enters a shard.

| Technology | npm package | Monthly CDN hits | Weekly downloads | Category | Why |
| --- | --- | --- | --- | --- | --- |
| Search Insights | `search-insights` | 2,565.8M | 4,242k | js-library | the registry lists no keywords, so the category is a guess |
| Workbox Cdn | `workbox-cdn` | 4,075.8M | 51k | pwa | weekly downloads below the promotion bar (100,000) |
| Meta Capi Param Builder Clientjs | `meta-capi-param-builder-clientjs` | 3,741.1M | 45k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess; the display name is long; check how the vendor writes it |
| Prebid Universal Creative | `prebid-universal-creative` | 6,581.7M | 2k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Attributes | `@finsweet/attributes` | 3,665.6M | 0k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Mealz Components | `mealz-components` | 2,630.1M | 2k | js-library | weekly downloads below the promotion bar (100,000); no homepage and no repository; the registry lists no license; the registry lists no keywords, so the category is a guess |
| Vanilla Lazyload | `vanilla-lazyload` | 1,030.3M | 69k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Wishlist | `@appmate/wishlist` | 2,386.6M | 1k | js-library | weekly downloads below the promotion bar (100,000); no homepage and no repository; no keyword from the browser-product vocabulary |
| Video.js Contrib Ads | `videojs-contrib-ads` | 984.4M | 65k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Elements | `@zonos/elements` | 1,461M | 4k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess |
| Design System | `@wix/design-system` | 673.5M | 131k | js-library | the registry lists no keywords, so the category is a guess |
| Growthbook | `@growthbook/growthbook` | 402.6M | 1,778k | js-library | the registry lists no keywords, so the category is a guess |
| Covet Pics Widget | `@covet-pics/covet-pics-widget` | 1,121.5M | 4k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess |
| Video.js Ima | `videojs-ima` | 606.9M | 56k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Jslib | `@sheerid/jslib` | 865.1M | 6k | js-library | weekly downloads below the promotion bar (100,000) |
| Vue Select | `vue-select` | 365.6M | 393k | js-library | the registry lists no keywords, so the category is a guess |
| WASM | `@cap.js/wasm` | 548.5M | 38k | security | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Javascript Tracker | `@snowplow/javascript-tracker` | 616.8M | 13k | analytics | weekly downloads below the promotion bar (100,000) |
| Baklava | `@trendyol/baklava` | 721.2M | 5k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Cookieconsent | `cookieconsent` | 397.8M | 100k | js-library | the registry lists no keywords, so the category is a guess |
| Yandex Metrica Watch | `yandex-metrica-watch` | 747.2M | 3k | js-library | weekly downloads below the promotion bar (100,000); no homepage and no repository; no keyword from the browser-product vocabulary |
| Fs Components | `@finsweet/fs-components` | 1,024.3M | 0k | ui | weekly downloads below the promotion bar (100,000); the registry lists no license |
| Disable Devtool | `disable-devtool` | 368.2M | 27k | js-library | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Widgets | `@alma/widgets` | 460.3M | 7k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess |
| Edgetag SDK Browser | `@blotoutio/edgetag-sdk-browser` | 543M | 3k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess |
| Id5 API JS | `@id5io/id5-api.js` | 538.9M | 1k | ads | weekly downloads below the promotion bar (100,000); no keyword from the browser-product vocabulary |
| Providers Blotout Wallet SDK | `@blotoutio/providers-blotout-wallet-sdk` | 420.2M | 2k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess; the display name is long; check how the vendor writes it |
| Providers Facebook SDK | `@blotoutio/providers-facebook-sdk` | 369.3M | 4k | js-library | weekly downloads below the promotion bar (100,000); the registry lists no keywords, so the category is a guess |

## Server and infrastructure lane (24)

These packages never ship a script tag, so neither the CDN signal nor the registry can prove them. Probe the signal in the last column on a live site, then write the rule by hand from `headers`, `cookies`, `meta` or `url` — a CDN path would detect nothing.

| Technology | npm package | Weekly downloads | Category | What to probe |
| --- | --- | --- | --- | --- |
| Mime DB | `mime-db` | 466,908k | database | an error page or an admin endpoint; a database is rarely visible from a page |
| Fresh | `fresh` | 235,521k | cache | response headers such as X-Cache, Age, X-Served-By |
| Send | `send` | 238,050k | server | the Server header or a vendor response header |
| Lru Cache | `lru-cache` | 866,428k | cache | response headers such as X-Cache, Age, X-Served-By |
| Import Fresh | `import-fresh` | 196,610k | cache | response headers such as X-Cache, Age, X-Served-By |
| Quick Lru | `@alloc/quick-lru` | 102,232k | maps | a response header, a cookie or a meta tag only this product emits |
| Env Paths | `env-paths` | 155,117k | cache | response headers such as X-Cache, Age, X-Served-By |
| Pg Pool | `pg-pool` | 106,522k | database | an error page or an admin endpoint; a database is rarely visible from a page |
| Auth JS | `@supabase/auth-js` | 70,478k | auth | a redirect to the vendor's auth host, or a session cookie |
| Quick Lru | `quick-lru` | 65,986k | maps | a response header, a cookie or a meta tag only this product emits |
| Auth Token | `@octokit/auth-token` | 52,332k | auth | a redirect to the vendor's auth host, or a session cookie |
| Ioredis | `ioredis` | 48,044k | cache | response headers such as X-Cache, Age, X-Served-By |
| Msal Common | `@azure/msal-common` | 51,392k | auth | a redirect to the vendor's auth host, or a session cookie |
| Keyv | `keyv` | 241,736k | state | a response header, a cookie or a meta tag only this product emits |
| Pglite | `@electric-sql/pglite` | 45,496k | database | an error page or an admin endpoint; a database is rarely visible from a page |
| JSON Pack | `@jsonjoy.com/json-pack` | 45,255k | cache | response headers such as X-Cache, Age, X-Served-By |
| Drizzle Kit | `drizzle-kit` | 44,161k | database | an error page or an admin endpoint; a database is rarely visible from a page |
| Commands | `@ioredis/commands` | 46,404k | cache | response headers such as X-Cache, Age, X-Served-By |
| Postgres | `postgres` | 41,390k | database | an error page or an admin endpoint; a database is rarely visible from a page |
| Msal Node | `@azure/msal-node` | 34,823k | auth | a redirect to the vendor's auth host, or a session cookie |
| Toad Cache | `toad-cache` | 30,756k | server | the Server header or a vendor response header |
| Drizzle Orm | `drizzle-orm` | 52,978k | database | an error page or an admin endpoint; a database is rarely visible from a page |
| Oauth4webapi | `oauth4webapi` | 30,563k | auth | a redirect to the vendor's auth host, or a session cookie |
| Openid Client | `openid-client` | 28,508k | auth | a redirect to the vendor's auth host, or a session cookie |

## Notes

- Automatic promotion only covers "this package is definitely loaded from a CDN": the signal is a path on jsDelivr, unpkg or esm.sh that belongs to that package alone, so it cannot blame another product.
- Every entry carries npm and jsDelivr sources plus bundle evidence, but the level stays at the lowest rung, `documented`. Confirm it on a real site and upgrade it to `reviewed`.
- When reviewing, check first: whether the display name matches the vendor's spelling, whether the category is right, and whether the bundle is really a browser build and not a Node-only `.cjs`.
