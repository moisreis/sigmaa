/**
 * @summary
 * Normalizes a Payload relationship value to a string identifier.
 *
 * @param value - Relationship ID, populated document, or null/undefined.
 * @returns The string ID, or null when absent.
 *
 * @example
 * ```ts
 * relId({ id: 12 }) // '12'
 * ```
 */
export function relId(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (typeof value === 'object' && 'id' in (value as Record<string, unknown>)) {
    const id = (value as Record<string, unknown>).id
    if (id === null || id === undefined) return null
    return String(id)
  }
  return null
}
