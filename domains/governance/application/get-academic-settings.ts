import 'server-only'
import type { Payload } from 'payload'
import { DEFAULT_ACADEMIC_SETTINGS, type AcademicSettings, type AverageRule } from '../domain/average-rule'

/**
 * @summary
 * Loads the institution's academic rules, falling back to default settings.
 *
 * @param payload - Initialized Payload instance.
 * @returns The effective academic settings.
 *
 * @example
 * ```ts
 * const settings = await getAcademicSettings(payload)
 * ```
 */
export async function getAcademicSettings(payload: Payload): Promise<AcademicSettings> {
  const { docs } = await payload.find({
    collection: 'institutions',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const inst = docs[0]

  return {
    averageCalculationRule: (inst?.averageCalculationRule ||
      DEFAULT_ACADEMIC_SETTINGS.averageCalculationRule) as AverageRule,
    minAverage:
      typeof inst?.minAverage === 'number' ? inst.minAverage : DEFAULT_ACADEMIC_SETTINGS.minAverage,
    maxAbsence:
      typeof inst?.maxAbsence === 'number' ? inst.maxAbsence : DEFAULT_ACADEMIC_SETTINGS.maxAbsence,
  }
}
