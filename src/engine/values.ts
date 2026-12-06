// Small shape helpers shared by the index builder, the matcher and analyze().
export function toArray<T>(value: T | T[]): T[] {
  return Array.isArray(value) ? value : [value];
}

/** Does this signal channel carry anything worth matching against? */
export function hasValues(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (value && (value as object).constructor === Object) return Object.keys(value).length > 0;
  return !!value;
}
