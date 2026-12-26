import { calculateAverage, type AverageRule, type GradeLike } from '@@/domains/governance/domain/average-rule-domain'
import { toDateOnly } from '@@/domains/shared/kernel/date-only-kernel'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'

export type GradeRecord = GradeLike & { appliedOn?: string | null }

export type SubjectAcademicRow = {
  assignmentId: string
  subjectName: string
  teacherName: string
  grades: GradeRecord[]
  lessons: number
  absences: number
  attendancePct: number | null
  overallAverage: number | null
}

export type AcademicPeriodRange = {
  id?: number | string
  name?: string | null
  startDate?: string | Date | null
  endDate?: string | Date | null
}

/**
 * @summary
 * Computes a subject's average restricted to an academic period.
 *
 * @param grades - Subject grades with application dates.
 * @param period - Academic period date range.
 * @param rule - Institution average rule.
 * @returns Rounded average, or null when no grades fall in the period.
 *
 * @example
 * ```ts
 * averageForPeriod(grades, period, 'simple_arithmetic')
 * ```
 */
export function averageForPeriod(
  grades: GradeRecord[],
  period: AcademicPeriodRange,
  rule: AverageRule,
): number | null {
  if (!period.startDate || !period.endDate) return null
  const start = toDateOnly(period.startDate)
  const end = toDateOnly(period.endDate)
  const periodGrades = grades.filter((g) => {
    if (!g.appliedOn) return false
    const d = toDateOnly(g.appliedOn)
    return d >= start && d <= end
  })
  const avg = calculateAverage(periodGrades, rule)
  return avg == null ? null : round1(avg)
}

/**
 * @summary
 * Returns the situation label for an average against the institution threshold.
 *
 * @param avg - Computed average, or null.
 * @param minAverage - Minimum passing average.
 * @returns Human-readable situation.
 *
 * @example
 * ```ts
 * situationForAverage(7.2, 6) // 'Aprov./Em dia'
 * ```
 */
export function situationForAverage(avg: number | null, minAverage: number): string {
  if (avg == null) return '—'
  return avg >= minAverage ? 'Aprov./Em dia' : 'Abaixo da média'
}
