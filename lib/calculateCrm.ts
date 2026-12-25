import type { Payload } from 'payload'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings'
import { calculateAverage } from '@@/domains/governance/domain/average-rule'

type Sum = { total: number; weight: number }

const add = (sum: Sum | undefined, value: number, weight: number): Sum => ({
  total: (sum?.total ?? 0) + value * weight,
  weight: (sum?.weight ?? 0) + weight,
})

const round = (value: number) => Math.round(value * 100) / 100

export async function calculateCrm(payload: Payload, schoolClass: string) {
  const settings = await getAcademicSettings(payload)

  const { docs: assignments } = await payload.find({
    collection: 'teaching-assignments',
    where: { schoolClass: { equals: schoolClass } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  if (!assignments.length) return { crm: null, students: [] as { student: string; cr: number }[] }

  const workloads = new Map(assignments.map((a) => [String(a.id), (a as { workload?: number }).workload ?? 1]))

  const { docs: grades } = await payload.find({
    collection: 'grades',
    where: { 'assessment.teachingAssignment': { in: [...workloads.keys()] } },
    depth: 1,
    pagination: false,
    overrideAccess: true,
  })

  // student -> subject (assignment) -> grades[]
  const byStudent = new Map<string, Map<string, { score: number; maxScore: number; weight: number }[]>>()

  for (const grade of grades) {
    const assessment = grade.assessment
    if (typeof assessment !== 'object' || assessment === null) continue
    const maxScore = typeof assessment.maxScore === 'number' ? assessment.maxScore : 0
    if (maxScore <= 0) continue
    const weight = typeof assessment.weight === 'number' ? assessment.weight : 1

    const student = grade.student
    const studentId = typeof student === 'object' && student ? String((student as { id: unknown }).id) : String(student)
    const assignment = assessment.teachingAssignment
    const assignmentId = typeof assignment === 'object' && assignment ? String((assignment as { id: unknown }).id) : String(assignment)

    const subjects = byStudent.get(studentId) ?? new Map()
    const list = subjects.get(assignmentId) ?? []
    const score = typeof grade.score === 'number' ? grade.score : Number(grade.score)
    if (!Number.isNaN(score)) list.push({ score, maxScore, weight })
    subjects.set(assignmentId, list)
    byStudent.set(studentId, subjects)
  }

  const students = [...byStudent].map(([student, subjects]) => {
    let cr: Sum | undefined
    for (const [assignmentId, list] of subjects) {
      const avg = calculateAverage(list, settings.averageCalculationRule)
      if (avg === null) continue
      cr = add(cr, avg, workloads.get(assignmentId) ?? 0)
    }
    if (!cr || cr.weight === 0) return { student, cr: 0 }
    return { student, cr: cr.total / cr.weight }
  }).filter((s) => s.cr > 0 || byStudent.get(s.student)?.size)

  const validForCrm = students.filter((s) => s.cr > 0)
  const crm = validForCrm.length ? validForCrm.reduce((sum, s) => sum + s.cr, 0) / validForCrm.length : null

  return {
    crm: crm === null ? null : round(crm),
    students: students.map((s) => ({ ...s, cr: round(s.cr) })),
  }
}
