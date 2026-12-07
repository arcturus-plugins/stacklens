// Network-side signals: response headers, script URLs and XHR hostnames. The
// page cannot see any of this, and many SaaS fingerprints only exist here.
import { apiNamespace } from "@/platform/extension";
import { MAX_TRACKED_URLS, headerCache, networkCache } from "./state";

interface HeaderValue {
  name?: string;
  value?: string;
}

interface WebRequestDetails {
  tabId: number;
  type?: string;
  url?: string;
  responseHeaders?: HeaderValue[];
}

/**
 * Register onHeadersReceived and onCompleted. `onNewDocument` fires when a main
 * frame starts, so the caller can drop the previous document's signals and any
 * pending rescan before they leak into the new scan.
 */
export function watchNetwork(onNewDocument: (tabId: number) => void) {
  const webRequest = apiNamespace<{
    onHeadersReceived?: {
      addListener: (listener: (details: WebRequestDetails) => void, filter: { urls: string[] }, extra: string[]) => void;
    };
    onCompleted?: {
      addListener: (listener: (details: WebRequestDetails) => void, filter: { urls: string[]; types?: string[] }) => void;
    };
  }>("webRequest");

  webRequest?.onHeadersReceived?.addListener(
    (details) => {
      if (details.tabId < 0 || details.type !== "main_frame") return;

      onNewDocument(details.tabId);

      const headers: Record<string, string[]> = {};

      for (const header of details.responseHeaders ?? []) {
        const name = String(header.name).toLowerCase();
        (headers[name] ??= []).push(header.value ?? "");
      }

      headerCache.set(details.tabId, {
        url: details.url ?? "",
        headers,
        at: Date.now(),
      });
    },
    { urls: ["http://*/*", "https://*/*"] },
    ["responseHeaders"],
  );

  webRequest?.onCompleted?.addListener(
    (details) => {
      if (details.tabId < 0 || !details.url) return;

      const entry = networkCache.get(details.tabId) ?? {
        scripts: new Set<string>(),
        xhr: new Set<string>(),
      };

      if (details.type === "script" && entry.scripts.size < MAX_TRACKED_URLS) {
        entry.scripts.add(details.url);
      }

      if (details.type === "xmlhttprequest" && entry.xhr.size < MAX_TRACKED_URLS) {
        try {
          const hostname = new URL(details.url).hostname;
          if (hostname) entry.xhr.add(hostname);
        } catch {
          // Ignore malformed request URLs.
        }
      }

      networkCache.set(details.tabId, entry);
    },
    { urls: ["http://*/*", "https://*/*"], types: ["script", "xmlhttprequest"] },
  );
}
