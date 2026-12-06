# Version coverage

Version reporting is the main goal of the database, so it is measured separately from plain detection.

## Headline numbers

| Metric                                                     | Value       |
| ---------------------------------------------------------- | ----------- |
| Technologies                                               | 772         |
| Technologies that can report a version                     | 296 (38.3%) |
| Explicit version capture rules                             | 146         |
| js / runtime channels that return the value as the version | 203         |
| Technologies detected but never versioned                  | 476         |

The second number is the one that matters at runtime: a technology counts as version capable when at least one of its channels can yield a version string.

## Where versions come from

| Channel                              | Rules | Rules with version capture | Typical evidence                                                                             |
| ------------------------------------ | ----- | -------------------------- | -------------------------------------------------------------------------------------------- |
| scriptSrc                            | 806   | 88                         | `vue@3.4.29`, `jquery-3.7.1.min.js`, `prismplayer/2.15.2`                                    |
| styleSrc                             | 52    | 19                         | `element-plus@2.4.4/dist/index.css`, `bootstrap/5.3.3/css/...`                               |
| headers                              | 107   | 29                         | `Server: nginx/1.24.0`, `X-Powered-By: PHP/8.2.1`, `X-Jenkins: 2.4xx`, `kbn-version: 8.13.0` |
| meta                                 | 45    | 10                         | `generator: WordPress 6.5.2`, `generator: Drupal 10.3.1`, `ajs-version-number`               |
| js                                   | 202   | 202                        | `Vue.version`, `jQuery.fn.jquery`, `React.version`, `Highcharts.version`                     |
| runtime                              | 1     | 1                          | `#app.__vue_app__.version` for Vue 3 production builds                                       |
| cookies, dom, scripts, url, protocol | 245   | 0                          | Presence only                                                                                |

## Evidence classes

The engine keeps one version per technology but the UI never invents one:

- **Direct** — the version came from an explicit header, `generator` tag, global property or capture group. Shown as `Name 1.2.3`.
- **Inferred** — the version was read from a mounted instance (`runtime`) or a versioned asset URL. Same presentation, but `docs/false-positive-cases.md` records the cases where this can be misleading.
- **Presence only** — the technology matched, no version was observable. Shown as `Name`.

`normalizeVersion` rejects values longer than 15 characters, values outside `^[A-Za-z0-9._-]+$` and numeric majors above 9999, so a cache token or a build hash cannot leak into the version column.

## Version families now covered

- **Frontend frameworks**: Vue.js (global + runtime instance), React, Angular, Svelte, Preact, SolidJS, Alpine.js, Ember.js, Lit, lit-element, lit-html, Backbone.js, Knockout, htmx, Aurelia.
- **UI kits**: Element UI, Element Plus, Ant Design, Ant Design Vue, Arco Design, Vuetify, Quasar, Vant, TDesign, Bootstrap, BootstrapVue, MUI, PrimeVue, PrimeReact, Semantic UI, Bulma, UIkit, Materialize, Foundation, Spectre, Tachyons.
- **Libraries**: jQuery, jQuery UI, Lodash, Underscore, Axios, Moment, Day.js, D3, Three.js, Chart.js, ECharts, Highcharts, ApexCharts, GSAP, anime.js, Lottie, Swiper, Slick, Owl Carousel, Splide, Flickity, SortableJS, Clipboard.js, NProgress, SweetAlert2, Toastify, Flatpickr, Select2, noUiSlider, Cropper.js, Dropzone, Quill, TinyMCE, Prism, highlight.js, KaTeX, MathJax, Marked, DOMPurify, CodeMirror, Monaco, i18next, RequireJS, SystemJS, Modernizr, Leaflet, Mapbox GL, Video.js, Plyr, hls.js, dash.js, flv.js, JW Player, Socket.IO, SignalR, Font Awesome, Iconify, Headless UI, Radix UI, Emotion, styled-components, Floating UI, Popper, Tippy.js, Core-js.
- **Tooling**: Vite, webpack, Rollup, esbuild, Babel, Rspack, Parcel, TypeScript-adjacent package paths.
- **Servers**: Nginx, Apache, IIS, Caddy, LiteSpeed, OpenResty, Tengine, Tomcat, Jetty, Undertow, Resin, Kestrel, Cowboy, Tornado, Twisted, Waitress, Uvicorn, Daphne, Hypercorn, Lighttpd, H2O, Cherokee, ATS, Squid, NGINX Unit, TongWeb, Apusic, BES, InforSuite, Nexus.
- **Languages and platforms**: PHP, ASP.NET, ASP.NET Core, Java stack hints, Python stack hints, WordPress, Drupal, Joomla, TYPO3, PrestaShop, VuePress and other `generator` based products.

## Known limits

1. **Bundled builds carry no version.** Vite/Webpack output with hashed filenames (`index-a1b2c3.js`) exposes nothing; a React 18 app shipped this way can only be reported as "React".
2. **Vue 3 production builds** do not expose `window.Vue`. The runtime channel reads `__vue_app__.version` from `#app`, `#root` or `[data-v-app]`, which covers the common case but not apps mounted on custom roots.
3. **CDN tag aliases.** `vue@3` is a floating tag and is deliberately not treated as a version; only fully dotted versions are captured.
4. **Server header scrubbing.** Many deployments strip `Server` and `X-Powered-By`, so server versions are the first thing to disappear.
5. **Proxy layers.** A CDN in front of the origin hides the origin server version; only the CDN is reported.
6. **The live check script** (`pnpm verify`) can read headers, cookies, meta and asset URLs but not window globals, mounted instances or rendered DOM, so its version count is a lower bound. The extension itself reads all channels.
