/**
 * @summary
 * Builds the assessment code from teacher, class, academic period and sequence.
 *
 * @param args - Teacher registration number, class code, period code and 1-based order.
 * @returns Code such as `TCH20260001VU9C/EM1A2026/PRD20260001CR57/01`.
 *
 * @example
 * ```ts
 * buildAssessmentCode({
 *   teacherRegistrationNumber: 'TCH20260001VU9C',
 *   classCode: 'EM1A2026',
 *   periodCode: 'PRD20260001CR57',
 *   order: 1,
 * })
 * ```
 */
export function buildAssessmentCode(args: {
  teacherRegistrationNumber?: string | null
  classCode?: string | null
  periodCode?: string | null
  order: number
}): string {
  const order = Number.isInteger(args.order) && args.order > 0 ? String(args.order).padStart(2, '0') : '01'
  return [
    args.teacherRegistrationNumber?.trim().toUpperCase(),
    args.classCode?.trim().toUpperCase(),
    args.periodCode?.trim().toUpperCase(),
    order,
  ]
    .filter(Boolean)
    .join('/')
}
