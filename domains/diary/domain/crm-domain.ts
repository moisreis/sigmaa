import { calculateAverage, type AverageRule, type GradeLike } from '@@/domains/governance/domain/average-rule-domain'

const round2 = (value: number) => Math.round(value * 100) / 100

export type CrmStudentResult = {
  student: string
  cr: number
}

export type ClassCrmResult = {
  crm: number | null
  students: CrmStudentResult[]
}

type Sum = { total: number; weight: number }

const add = (sum: Sum | undefined, value: number, weight: number): Sum => ({
  total: (sum?.total ?? 0) + value * weight,
  weight: (sum?.weight ?? 0) + weight,
})

/**
 * @summary
 * Computes a student's weighted average across assignments and the class CRM.
 *
 * @param args - Grades grouped by student and assignment, assignment workloads and rule.
 * @returns Class CRM and per-student CR.
 *
 * @example
 * ```ts
 * computeClassCrm({ byStudent, workloads, rule })
 * ```
 */
export function computeClassCrm(args: {
  byStudent: Map<string, Map<string, GradeLike[]>>
  workloads: Map<string, number>
  rule: AverageRule
}): ClassCrmResult {
  const { byStudent, workloads, rule } = args

  const students = [...byStudent]
    .map(([student, subjects]) => {
      let cr: Sum | undefined
      for (const [assignmentId, list] of subjects) {
        const avg = calculateAverage(list, rule)
        if (avg === null) continue
        cr = add(cr, avg, workloads.get(assignmentId) ?? 0)
      }
      if (!cr || cr.weight === 0) return { student, cr: 0 }
      return { student, cr: cr.total / cr.weight }
    })
    .filter((s) => s.cr > 0 || byStudent.get(s.student)?.size)

  const validForCrm = students.filter((s) => s.cr > 0)
  const crm = validForCrm.length
    ? validForCrm.reduce((sum, s) => sum + s.cr, 0) / validForCrm.length
    : null

  return {
    crm: crm === null ? null : round2(crm),
    students: students.map((s) => ({ ...s, cr: round2(s.cr) })),
  }
}
