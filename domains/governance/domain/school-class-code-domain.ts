const levelPrefixes: Record<string, string> = {
  ef1: 'EF1',
  ef2: 'EF2',
  em: 'EM',
}

/**
 * Converts a 1-based creation sequence into letters: 1 → A, 2 → B, ..., 26 → Z, 27 → AA.
 *
 * @param sequence - 1-based creation order within a grade and school year.
 * @returns The letter suffix, or an empty string for invalid input.
 *
 * @example
 * ```ts
 * sequenceToLetters(1) // 'A'
 * ```
 */
export function sequenceToLetters(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) return ''
  let remaining = sequence
  let letters = ''
  while (remaining > 0) {
    remaining -= 1
    letters = String.fromCharCode(65 + (remaining % 26)) + letters
    remaining = Math.floor(remaining / 26)
  }
  return letters
}

/**
 * Builds the automatic school class code from level, grade, creation order and school year.
 *
 * @param args - Level (`em`, `ef1`, `ef2`), grade (`em_1`, `ef_6`, ...), sequence and year.
 * @returns The generated code (e.g. `EM1A2026`), or undefined when data is incomplete.
 *
 * @example
 * ```ts
 * buildSchoolClassCode({ educationLevel: 'em', gradeLevel: 'em_1', sequence: 1, year: 2026 })
 * // 'EM1A2026'
 * ```
 */
export function buildSchoolClassCode(args: {
  educationLevel?: string | null
  gradeLevel?: string | null
  sequence: number
  year?: number | null
}): string | undefined {
  const prefix = levelPrefixes[String(args.educationLevel ?? '')]
  const grade = /^[^_]+_(\d+)$/.exec(String(args.gradeLevel ?? ''))?.[1]
  const letters = sequenceToLetters(args.sequence)
  if (!prefix || !grade || !letters || !Number.isInteger(args.year)) return undefined
  return `${prefix}${grade}${letters}${args.year}`
}
