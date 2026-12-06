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
    ...(browser === "firefox"
      ? {
          browser_specific_settings: {
            gecko: {
              id: "stacklens@local",
              strict_min_version: "128.0",
            },
          },
        }
      : {}),
  }),
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
