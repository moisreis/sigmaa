/**
 * @summary
 * Builds the teaching assignment code from the subject name and class code.
 *
 * Diacritics and non-alphanumeric characters are stripped from the subject.
 *
 * @param subjectName - Subject name (e.g. `Matemática`).
 * @param classCode - School class code (e.g. `EM1A2026`).
 * @returns The assignment code (e.g. `MATEMATICA/EM1A2026`).
 *
 * @example
 * ```ts
 * buildTeachingAssignmentCode('Matemática', 'EM1A2026') // 'MATEMATICA/EM1A2026'
 * ```
 */
export function buildTeachingAssignmentCode(
  subjectName?: string | null,
  classCode?: string | null,
): string {
  const subject = (subjectName ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
  const schoolClass = (classCode ?? '').trim().toUpperCase()
  return `${subject}/${schoolClass}`
}
