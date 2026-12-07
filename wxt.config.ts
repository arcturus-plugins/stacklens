import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

// MV3 build for both browsers. Permissions are the minimum a scan needs:
// scripting injects the collectors, webRequest reads response headers and
// script/XHR urls, cookies reads server-set cookies.
export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-vue"],
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: "StackLens",
    short_name: "StackLens",
    description: "Technology stack and version inspector.",
    permissions: ["scripting", "webRequest", "cookies"],
    author: "ARCTURUS",
    host_permissions: ["http://*/*", "https://*/*"],
    action: {
      default_title: "StackLens",
      default_icon: { 16: "icon/16.png", 32: "icon/32.png", 48: "icon/48.png", 96: "icon/96.png", 128: "icon/128.png" },
    },
    ...(browser === "firefox"
      ? {
          browser_specific_settings: {
            gecko: {
              id: "stacklens@arcturus.dev",
              // The built-in data-collection consent screen ships in 140; below
              // that an extension that declares the key would install without one.
              strict_min_version: "140.0",
              // Required for every new AMO submission since 2025-11-03. A scan
              // runs entirely in the browser: page signals are read locally and
              // nothing is transmitted, so this is "none".
              data_collection_permissions: { required: ["none"] },
            },
          },
        }
      : {}),
  }),
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
