import type { Payload } from 'payload'

export type AverageRule = 'weighted_by_assessment_weight' | 'simple_arithmetic'

export type GradeLike = {
  score: number
  weight: number
  maxScore: number
}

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

export async function getAcademicSettings(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'institutions',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const inst = docs[0]
  return {
    averageCalculationRule: (inst?.averageCalculationRule || 'weighted_by_assessment_weight') as AverageRule,
    minAverage: typeof inst?.minAverage === 'number' ? inst.minAverage : 6,
    maxAbsence: typeof inst?.maxAbsence === 'number' ? inst.maxAbsence : 25,
  }
}

export function round1(value: number) {
  return Math.round(value * 10) / 10
}
