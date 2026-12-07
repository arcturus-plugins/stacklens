// Service worker entry point: wiring only. The scan itself lives in
// @/background/scan, the network listeners in @/background/network, and the
// matching engine stays in @/engine with no browser API of its own.
import { apiNamespace } from "@/platform/extension";
import { loadDatabase } from "@/engine";
import { watchNetwork } from "@/background/network";
import { clearRescan, scanTab } from "@/background/scan";
import { forgetTab, networkCache } from "@/background/state";

interface RuntimeMessage {
  type?: string;
  tabId?: number;
  force?: boolean;
}

export default defineBackground(() => {
  watchNetwork((tabId) => {
    // A main-frame response starts a new document: script and XHR signals from
    // the previous page must not leak into this scan.
    networkCache.delete(tabId);
    clearRescan(tabId);
  });

  apiNamespace<{
    onRemoved?: { addListener: (listener: (tabId: number) => void) => void };
  }>("tabs")?.onRemoved?.addListener((tabId) => {
    forgetTab(tabId);
    clearRescan(tabId);
  });

  apiNamespace<{
    onMessage?: {
      addListener: (listener: (message: RuntimeMessage, sender: unknown, sendResponse: (response: unknown) => void) => boolean | void) => void;
    };
  }>("runtime")?.onMessage?.addListener((message, _sender, sendResponse) => {
    if ((message?.type === "stacklens:scan" || message?.type === "stacklens:refresh") && typeof message.tabId === "number") {
      const force = message.type === "stacklens:refresh" || message.force === true;

      scanTab(message.tabId, !force).then(sendResponse, (error) => sendResponse({ error: "failed", message: String(error) }));

      return true;
    }

    if (message?.type === "stacklens:meta") {
      sendResponse({ technologies: loadDatabase().technologies.length });
    }

    return false;
  });
});
