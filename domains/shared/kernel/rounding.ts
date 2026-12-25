/**
 * @summary
 * Rounds a number to one decimal place.
 *
 * @param value - Number to round.
 * @returns The rounded number.
 *
 * @example
 * ```ts
 * round1(8.46) // 8.5
 * ```
 */
export function round1(value: number) {
  return Math.round(value * 10) / 10
}
