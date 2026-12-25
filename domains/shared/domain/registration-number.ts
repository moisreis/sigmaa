// Alphabet used for the non-sequential suffix of registration numbers.
export const REGISTRATION_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

// Number of sequential digits reserved per registration prefix/year.
export const REGISTRATION_SEQUENCE_DIGITS = 4

export const REGISTRATION_SEQUENCE_LIMIT = 10 ** REGISTRATION_SEQUENCE_DIGITS - 1

/**
 * @summary
 * Builds the year-scoped prefix of a registration number.
 *
 * @param prefix - Context prefix (e.g. `STD`, `DSC`).
 * @param year - Registration year.
 * @returns The base prefix.
 *
 * @example
 * ```ts
 * registrationBase('STD', 2026) // 'STD2026'
 * ```
 */
export function registrationBase(prefix: string, year: number): string {
  return `${prefix}${year}`
}

/**
 * @summary
 * Computes the next sequence number from the last issued registration.
 *
 * @param last - Last registration number, if any.
 * @param base - Year-scoped prefix.
 * @returns The next sequence starting at 1.
 *
 * @example
 * ```ts
 * nextRegistrationSequence('STD20260003ABCD', 'STD2026') // 4
 * ```
 */
export function nextRegistrationSequence(last: string | undefined, base: string): number {
  return (Number(last?.slice(base.length, base.length + REGISTRATION_SEQUENCE_DIGITS)) || 0) + 1
}

/**
 * @summary
 * Formats a complete registration number.
 *
 * @param base - Year-scoped prefix.
 * @param sequence - Sequential number.
 * @param suffix - Random alphanumeric suffix.
 * @returns The formatted registration number.
 *
 * @example
 * ```ts
 * formatRegistrationNumber('STD2026', 1, 'ABCD') // 'STD20260001ABCD'
 * ```
 */
export function formatRegistrationNumber(base: string, sequence: number, suffix: string): string {
  return `${base}${String(sequence).padStart(REGISTRATION_SEQUENCE_DIGITS, '0')}${suffix}`
}
