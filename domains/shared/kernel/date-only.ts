/**
 * @summary
 * Converts a date value to its `YYYY-MM-DD` representation.
 *
 * @param value - Date instance or ISO/date string.
 * @returns The date-only string.
 *
 * @example
 * ```ts
 * toDateOnly(new Date('2026-03-15T10:00:00Z')) // '2026-03-15'
 * ```
 */
export function toDateOnly(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const s = String(value)
  return s.includes('T') ? s.slice(0, 10) : s.slice(0, 10)
}
