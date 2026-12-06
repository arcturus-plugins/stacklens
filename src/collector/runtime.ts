// Runs inside the inspected page. Self-contained by contract: no imports and no
// module scope references, because only the function body reaches the page.
/**
 * Read versions that only exist on the mounted application instance.
 * Vue 3 stores `version` on the app object it attaches to the container, Vue 2
 * keeps the constructor on the root instance; both are invisible from the
 * isolated world, so this runs in the page world.
 */
export function collectRuntimeVersions(): Record<string, string> {
  const versionOf = (el: Element): string => {
    const host = el as unknown as {
      __vue_app__?: { version?: string };
      __vue__?: { $root?: { $options?: { _base?: { version?: string } } } };
    };

    const app = host.__vue_app__;
    if (app && typeof app.version === "string") return app.version;

    const base = host.__vue__?.$root?.$options?._base;
    return typeof base?.version === "string" ? base.version : "";
  };

  for (const selector of ["#app", "#root", "[data-v-app]"]) {
    const el = document.querySelector(selector);
    if (!el) continue;

    const version = versionOf(el);
    if (version) return { vue: version };
  }

  let checked = 0;

  for (const el of Array.from(document.querySelectorAll("*"))) {
    if (++checked > 1200) break;

    const version = versionOf(el);
    if (version) return { vue: version };
  }

  return {};
}
