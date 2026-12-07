// Thin wrapper over the extension API.
// Browsers disagree on whether `browser.*` returns promises, so every call is
// handled through a callback and resolved once, whichever style is supported.
type AnyApi = Record<string, any>;

// Resolved per call, not at import time: tests install a fake `chrome` object
// before the first scan, and a bundle that read the global once would keep the
// reference it saw during module initialisation.
function hostApi(): AnyApi {
  return (globalThis as AnyApi).chrome ?? (globalThis as AnyApi).browser ?? {};
}

export function apiNamespace<T = AnyApi>(name: string): T {
  return hostApi()[name] as T;
}

export function call<T = unknown>(path: string, ...args: unknown[]): Promise<T> {
  const [namespace, method] = path.split(".");

  if (!namespace || !method) {
    return Promise.reject(new Error(`Invalid extension API path: ${path}`));
  }

  const api = hostApi();
  const target = api[namespace];

  if (!target || typeof target[method] !== "function") {
    return Promise.reject(new Error(`Unsupported extension API: ${path}`));
  }

  return new Promise<T>((resolve, reject) => {
    const settle = (value: T) => {
      const error = api.runtime?.lastError;
      if (error) reject(new Error(error.message));
      else resolve(value);
    };

    try {
      const maybe = target[method](...args, settle);

      if (maybe && typeof maybe.then === "function") {
        (maybe as Promise<T>).then(resolve, reject);
      }
    } catch (error) {
      reject(error as Error);
    }
  });
}

/** Evaluate a function inside a tab and return its value. */
export async function evaluateInTab<T>(tabId: number, func: (...args: any[]) => T, options: { world?: "MAIN"; args?: unknown[] } = {}): Promise<T | null> {
  const injection: Record<string, unknown> = { target: { tabId }, func };
  if (options.world) injection.world = options.world;
  if (options.args) injection.args = options.args;

  const results = await call<Array<{ result?: T }>>("scripting.executeScript", injection);

  if (!Array.isArray(results)) throw new Error("executeScript returned no result list");
  if (!results.length) throw new Error("executeScript returned an empty result list");

  return (results[0]?.result ?? null) as T | null;
}
