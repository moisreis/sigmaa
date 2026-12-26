import { round1 } from '@@/domains/shared/kernel/rounding-kernel'

export type AttendanceRecordLike = {
  present: boolean
}

export type AverageAttendanceResult = {
  percentage: number | null
  present: number
  total: number
}

/**
 * @summary
 * Computes the attendance percentage from a set of attendance records.
 *
 * @param records - Attendance records with a `present` flag.
 * @returns Present count, total lessons and rounded percentage.
 *
 * @example
 * ```ts
 * calculateAttendancePercentage([{ present: true }, { present: false }])
 * // { percentage: 50, present: 1, total: 2 }
 * ```
 */
export function calculateAttendancePercentage(
  records: AttendanceRecordLike[],
): AverageAttendanceResult {
  const total = records.length
  const present = records.filter((record) => Boolean(record.present)).length
  const percentage = total > 0 ? round1((present / total) * 100) : null

  return { percentage, present, total }
}

/**
 * @summary
 * Computes the absence count and attendance percentage for a lesson set.
 *
 * @param lessons - Total number of lessons.
 * @param absences - Number of absences.
 * @returns Rounded attendance percentage, or null without lessons.
 *
 * @example
 * ```ts
 * percentageFromLessons(20, 2) // 90
 * ```
 */
export function percentageFromLessons(lessons: number, absences: number): number | null {
  return lessons > 0 ? round1(((lessons - absences) / lessons) * 100) : null
}
