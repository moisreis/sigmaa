import type { Payload } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings-use-case'
import type { GradeLike } from '@@/domains/governance/domain/average-rule-domain'
import { computeClassCrm, type ClassCrmResult } from '../domain/crm-domain'

/**
 * @summary
 * Calculates the coefficient of performance (CRM) of a school class.
 *
 * @param payload - Initialized Payload instance.
 * @param schoolClass - School class ID.
 * @returns Class CRM and per-student CR.
 *
 * @example
 * ```ts
 * const result = await calculateCrm(payload, '3')
 * ```
 */
export async function calculateCrm(payload: Payload, schoolClass: string): Promise<ClassCrmResult> {
  const settings = await getAcademicSettings(payload)

  const { docs: assignments } = await payload.find({
    collection: 'teaching-assignments',
    where: { schoolClass: { equals: schoolClass } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  if (!assignments.length) return { crm: null, students: [] }

  const workloads = new Map(
    assignments.map((a) => [String(a.id), (a as { workload?: number }).workload ?? 1]),
  )

  const { docs: grades } = await payload.find({
    collection: 'grades',
    where: { 'assessment.teachingAssignment': { in: [...workloads.keys()] } },
    depth: 1,
    pagination: false,
    overrideAccess: true,
  })

  // student -> subject (assignment) -> grades[]
  const byStudent = new Map<string, Map<string, GradeLike[]>>()

  for (const grade of grades) {
    const assessment = grade.assessment
    if (typeof assessment !== 'object' || assessment === null) continue
    const maxScore = typeof assessment.maxScore === 'number' ? assessment.maxScore : 0
    if (maxScore <= 0) continue
    const weight = typeof assessment.weight === 'number' ? assessment.weight : 1

    const studentId = relId(grade.student)
    const assignmentId = relId((assessment as { teachingAssignment?: unknown }).teachingAssignment)
    if (!studentId || !assignmentId) continue

    const subjects = byStudent.get(studentId) ?? new Map<string, GradeLike[]>()
    const list = subjects.get(assignmentId) ?? []
    const score = typeof grade.score === 'number' ? grade.score : Number(grade.score)
    if (!Number.isNaN(score)) list.push({ score, maxScore, weight })
    subjects.set(assignmentId, list)
    byStudent.set(studentId, subjects)
  }

  return computeClassCrm({ byStudent, workloads, rule: settings.averageCalculationRule })
}
