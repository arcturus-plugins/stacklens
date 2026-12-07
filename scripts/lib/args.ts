// Command-line flag parsing, shared by the audit and probe scripts.
//
// `tsconfig` runs with `noUncheckedIndexedAccess`, so every `argv[i]` is
// `string | undefined`. Reading an index once here keeps that union from
// leaking into each call site, and gives one place to state the rule: a flag
// with a missing or empty value falls back.
export function argValue(argv: string[], flag: string, fallback: string): string {
  const at = argv.indexOf(flag);
  if (at < 0) return fallback;

  const value = argv[at + 1];
  return value !== undefined && value !== "" ? value : fallback;
}

/** Numeric flag, falling back when the flag is absent, empty or not a number. */
export function argNumber(argv: string[], flag: string, fallback: number): number {
  const at = argv.indexOf(flag);
  if (at < 0) return fallback;

  // `Number("")` is 0, which is a perfectly valid-looking count; an absent value
  // must therefore fall back before parsing rather than after.
  const raw = argv[at + 1];
  if (raw === undefined || raw.trim() === "") return fallback;

  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}
