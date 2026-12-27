/**
 * @summary
 * Builds the exam code from its assessment code and 1-based exam order.
 *
 * @param assessmentCode - Generated assessment code.
 * @param order - 1-based exam order for that assessment.
 * @returns Code such as `TCH20260001VU9C/EM1A2026/PRD20260001CR57/01/P01`.
 *
 * @example
 * ```ts
 * buildExamCode('TCH20260001VU9C/EM1A2026/PRD20260001CR57/01', 1)
 * ```
 */
export function buildExamCode(assessmentCode?: string | null, order = 1): string {
  const seq = Number.isInteger(order) && order > 0 ? String(order).padStart(2, '0') : '01'
  return `${(assessmentCode ?? '').trim().toUpperCase()}/P${seq}`
}
