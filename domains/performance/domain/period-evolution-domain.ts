import { calculateAverage, type AverageRule } from '@@/domains/governance/domain/average-rule-domain'
import type { AcademicPeriodLike } from '@@/domains/governance/domain/academic-period-domain'
import { toDateOnly } from '@@/domains/shared/kernel/date-only-kernel'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'
import type { PeriodEvolutionPoint, SubjectSummary } from '@@/domains/diary/domain/subject-summary-domain'

export type { AcademicPeriodLike }

/**
 * @summary
 * Computes the student's average evolution per academic period.
 *
 * @param args - Academic periods, subject summaries and institution average rule.
 * @returns One average point per period.
 *
 * @example
 * ```ts
 * buildPeriodEvolution({ periods, subjects, rule: 'simple_arithmetic' })
 * ```
 */
export function buildPeriodEvolution(args: {
  periods: AcademicPeriodLike[]
  subjects: SubjectSummary[]
  rule: AverageRule
}): PeriodEvolutionPoint[] {
  const { periods, subjects, rule } = args

  return periods.map((p) => {
    const start = toDateOnly(p.startDate)
    const end = toDateOnly(p.endDate)
    const periodGrades = subjects.flatMap((s) =>
      s.grades
        .filter((g) => {
          if (!g.appliedOn) return false
          const d = toDateOnly(g.appliedOn)
          return d >= start && d <= end
        })
        .map((g) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })),
    )
    const avg = calculateAverage(periodGrades, rule)
    return {
      periodId: String(p.id),
      periodName: p.registrationNumber || String(p.year || ''),
      average: avg == null ? null : round1(avg),
    }
  })
}
