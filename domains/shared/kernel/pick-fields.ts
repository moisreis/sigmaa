/**
 * @summary
 * Picks a subset of keys from an object.
 *
 * @param obj - Source object, or null/undefined.
 * @param keys - Keys to copy when present.
 * @returns Object containing only the requested keys.
 *
 * @example
 * ```ts
 * pickFields({ score: 8, student: 1 }, ['score']) // { score: 8 }
 * ```
 */
export function pickFields<T extends Record<string, unknown>>(
  obj: T | null | undefined,
  keys: string[],
) {
  const out: Record<string, unknown> = {}
  if (!obj) return out
  for (const key of keys) out[key] = obj[key]
  return out
}
