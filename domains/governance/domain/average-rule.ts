export type AverageRule = 'weighted_by_assessment_weight' | 'simple_arithmetic'

export type GradeLike = {
  score: number
  weight: number
  maxScore: number
}

export type AcademicSettings = {
  averageCalculationRule: AverageRule
  minAverage: number
  maxAbsence: number
}

export const DEFAULT_ACADEMIC_SETTINGS: AcademicSettings = {
  averageCalculationRule: 'weighted_by_assessment_weight',
  minAverage: 6,
  maxAbsence: 25,
}

/**
 * @summary
 * Calculates the average grade on a 0–10 scale according to the institution rule.
 *
 * @param grades - Grades with score, assessment weight and maximum score.
 * @param rule - Institution average calculation rule.
 * @returns The average, or null when there are no computable grades.
 *
 * @example
 * ```ts
 * calculateAverage([{ score: 8, weight: 2, maxScore: 10 }], 'weighted_by_assessment_weight')
 * // 8
 * ```
 */
export function calculateAverage(grades: GradeLike[], rule: AverageRule): number | null {
  const valid = grades.filter((g) => g.maxScore > 0 && !Number.isNaN(g.score))
  if (valid.length === 0) return null

  if (rule === 'simple_arithmetic') {
    const sum = valid.reduce((acc, g) => acc + (g.score / g.maxScore) * 10, 0)
    return sum / valid.length
  }

  // weighted_by_assessment_weight (default)
  let total = 0
  let weights = 0
  for (const g of valid) {
    const weight = g.weight > 0 ? g.weight : 0
    if (weight === 0) continue
    total += (g.score / g.maxScore) * 10 * weight
    weights += weight
  }
  if (weights === 0) return null
  return total / weights
}
