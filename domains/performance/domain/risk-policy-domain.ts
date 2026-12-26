import { calculateAverage, type AverageRule, type GradeLike } from '@@/domains/governance/domain/average-rule-domain'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'

// Avoids flagging "100% absence" after a single lesson.
export const MIN_LESSONS_FOR_ABSENCE_RISK = 4

export type RiskCriterion = 'average' | 'absence'

export type RiskEvaluation = {
  criterion: RiskCriterion
  observed: number
  atRisk: boolean
}

export type RiskThresholds = {
  minAverage: number
  maxAbsence: number
  averageRule: AverageRule
}

/**
 * @summary
 * Evaluates average and absence risk criteria for a student in an assignment.
 *
 * Only academic indicators are used; race/color is never a criterion.
 *
 * @param args - Student grades, attendance records and institution thresholds.
 * @returns One evaluation per criterion.
 *
 * @example
 * ```ts
 * evaluateRiskCriteria({ grades: [], attendance: [], thresholds })
 * ```
 */
export function evaluateRiskCriteria(args: {
  grades: GradeLike[]
  attendance: Array<{ present: boolean }>
  thresholds: RiskThresholds
}): RiskEvaluation[] {
  const { grades, attendance, thresholds } = args

  const average = calculateAverage(grades, thresholds.averageRule)
  const absenceCount = attendance.filter((lesson) => !lesson.present).length
  const absence = (absenceCount / (attendance.length || 1)) * 100

  return [
    {
      criterion: 'average',
      observed: average ?? 0,
      atRisk: average !== null && average < thresholds.minAverage,
    },
    {
      criterion: 'absence',
      observed: round1(absence),
      atRisk: attendance.length >= MIN_LESSONS_FOR_ABSENCE_RISK && absence > thresholds.maxAbsence,
    },
  ]
}
