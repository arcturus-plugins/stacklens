// JSON and error helpers shared by the dev scripts.
//
// The scripts read two kinds of JSON: our own artefact files (whose shape is
// declared here or next door) and third-party input that must be validated
// before use. `readJson<T>` covers the first; `isObject`/`asArray` narrow the
// second without falling back to `any`.
import { readFileSync } from "node:fs";

export type JsonObject = Record<string, unknown>;

export function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isString(value: unknown): value is string {
  return typeof value === "string";
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(isString) : [];
}

/** Message of a thrown value, for the `catch (error)` blocks these scripts use. */
export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Parse a file that is known to match `T`; throws like `JSON.parse` does. */
export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

/** Pretty JSON plus a trailing newline, the format every artefact in docs/ uses. */
export function jsonText(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}
