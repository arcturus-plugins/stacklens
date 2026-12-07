# StackLens privacy policy

Last updated: 2026-12-07

StackLens is a browser extension that identifies the technologies behind the page you
are viewing. It runs entirely inside your browser.

## What StackLens reads

When you open the popup, StackLens scans the tab you are looking at. To do that it reads,
on that tab only:

- the page URL, response headers, meta tags, cookies, script and stylesheet URLs;
- inline script text, the first 4 KB of up to 18 external scripts and 14 stylesheets;
- up to 50 external script bodies, at most 64 KB each and 800 KB in total per scan;
- the names of XHR hosts the page contacted while the tab was open;
- window globals and DOM attributes that the signature database declares.

## What StackLens sends

Nothing. There is no server, no analytics, no telemetry, no account, no remote
configuration. Scan results, cached headers and cached script bodies live in the
extension's own memory and are dropped when the tab closes or the extension's service
worker restarts. The brand-mark icon map ships inside the package and is decompressed
locally.

## What StackLens stores

Only in memory, never on disk and never outside the browser:

- per-tab response headers (10 minutes), scan results (30 seconds),
  script bodies (80 URLs), and a per-hostname detection cache (24 hours, 300 hosts);
- all of these are cleared when the tab closes or the browser quits.

StackLens sets no cookies, writes no `localStorage`, and reads no browsing history.

## Permissions and why they are needed

| Permission                  | Why                                                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripting`                 | Inject the small collectors into the current tab to read page signals.                                                                        |
| `webRequest`                | Read response headers and observe script/XHR request URLs for the current tab. Nothing is blocked or modified.                                |
| `cookies`                   | Read cookies set by the current site, because server-side products (ASP.NET, Laravel, Cloudflare) identify themselves in cookie names.        |
| `http://*/*`, `https://*/*` | Any website can be inspected, so the host permission cannot be narrowed to a list. StackLens only touches the tab that is open and its popup. |

StackLens does not run on `chrome://`, `about:`, extension or store pages; those scans
return a "page not accessible" message.

## Third-party content

Brand marks come from [simple-icons](https://simpleicons.org) and are CC0 1.0. They
remain trademarks of their owners and are used only to identify the detected product.
Fonts are bundled ([Victor Mono](https://rubjo.github.io/victor-mono/), SIL OFL 1.1).

## Changes

Any change to what StackLens reads or sends will be published in this document and in
`docs/changelog.md` before the release that introduces it.

## Contact

Open an issue at the project repository, or write to the author listed in the store
listing.
