# Store listing copy

Ready-to-paste text for the Chrome Web Store and addons.mozilla.org. Screenshots and
the promotional tile still have to be captured by hand (see the checklist at the end).

## Name

StackLens

## Short description (Chrome: max 132 characters)

See what any website is built with — frameworks, CMS, CDN, server, analytics — and the
versions they expose. (118 characters)

## Detailed description

StackLens reads the page in front of you and names its stack: frameworks, UI libraries,
CMS, e-commerce platforms, web servers, CDNs, analytics, tag managers, security products
and more, from a database of 936 technologies and 1881 signature rules.

It reports versions whenever the page exposes one. A Vue 3.4.29 build, WordPress 6.5.2,
Nginx 1.24.0 or jQuery 3.7.1 shows up with its number instead of a bare name.

What makes it different:

- It reads the same signals a person would, and says which one matched: response
  headers, cookies, meta tags, script and stylesheet URLs, inline and external script
  bodies, window globals, mounted app instances and DOM shape.
- It tells the page's own stack from what the page merely loads. An Angular app that
  embeds a React widget off somebody else's CDN shows React with an "Embedded" chip
  instead of pretending React is the framework.
- It never guesses a version. If the number is not on the page, the row has no version
  and says so.
- It works offline. No account, no server, no analytics; the signature database and
  every icon ship inside the package.

Everything runs locally and nothing leaves your browser. Details:
`docs/privacy-policy.md`.

## Category

Developer tools

## Single purpose (Chrome review field)

Identify the technologies and versions used by the website in the current tab.

## Permission justifications (Chrome review fields)

- `scripting`: inject small, read-only collectors into the active tab to read page
  signals (meta tags, inline script text, globals, DOM attributes). Nothing is written
  to the page.
- `webRequest`: read response headers and the URLs of script and XHR requests for the
  active tab. Requests are observed only — nothing is blocked, redirected or modified.
- `cookies`: read cookies set by the active site to recognise server-side products
  (ASP.NET, Laravel, Cloudflare, and similar) that name themselves in cookie keys.
- Host permissions `http://*/*`, `https://*/*`: any website can be inspected, so the
  permission cannot be a fixed list. StackLens only reads the tab that is open when the
  popup is opened or refreshed.

## Remote code

None. All JavaScript executes from the package. No `eval`, no remotely hosted scripts,
no remote configuration.

## Data usage questionnaire (Chrome)

- Does the extension collect user data? **No.**
- Sold to third parties: no. Used for purposes unrelated to the single purpose: no.
- Uses remote code: no.

## Firefox (AMO)

- Summary: See what any website is built with, and the versions it exposes.
- Categories: Developer tools
- Data collection: **None** — declared in the manifest as
  `browser_specific_settings.gecko.data_collection_permissions.required = ["none"]`.
- Notes for the reviewer: the extension reads page signals locally; nothing is
  transmitted. It does not run on privileged pages and reports "page not accessible"
  there.

## Release checklist

1. `pnpm check` — typecheck (app + scripts), 293+ checks.
2. `pnpm build && pnpm build:firefox` — both manifests, then verify
   `.output/*/manifest.json` (version, permissions, gecko block).
3. `pnpm zip && pnpm zip:firefox && pnpm zip:firefox --sources`.
4. Screenshots: 1280×800 or 640×400, at least one of the popup on a real site; 5 would
   cover a stack page, an embedded row, an empty page and a restricted page.
5. Promo tile 440×280 (Chrome), icon 128×128 already in `public/icon/`.
6. Privacy policy URL: publish `docs/privacy-policy.md` (GitHub Pages or the repo page)
   and paste the link into both stores.
7. Bump `package.json` version, add the matching `docs/changelog.md` heading, rebuild.

## Known limits to state honestly in the listing

- Some stacks expose no version at all: webpack (no runtime version API), crypto-js (no
  `version` property), Vite production builds, Angular built from source (`0.0.0`
  placeholder). The row still appears; the version stays empty.
- Pages that render entirely from a service worker or a sandboxed iframe may expose
  fewer signals.
- Scans on `chrome://`, `about:` and extension pages are blocked by the browser.
