import type { Payload } from 'payload'

type Sum = { total: number; weight: number }

const add = (sum: Sum | undefined, value: number, weight: number): Sum => ({
  total: (sum?.total ?? 0) + value * weight,
  weight: (sum?.weight ?? 0) + weight,
})

const round = (value: number) => Math.round(value * 100) / 100

export async function calculateCrm(payload: Payload, schoolClass: string) {
  const { docs: assignments } = await payload.find({
    collection: 'teaching-assignments',
    where: { schoolClass: { equals: schoolClass } },
    depth: 0,
    pagination: false,
  })
  if (!assignments.length) return { crm: null, students: [] }

  const workloads = new Map(assignments.map((a) => [a.id, a.workload]))

  const { docs: grades } = await payload.find({
    collection: 'grades',
    where: { 'assessment.teachingAssignment': { in: [...workloads.keys()] } },
    depth: 1,
    pagination: false,
  })

  // student -> subject (assignment) -> weighted sum
  const byStudent = new Map<string, Map<string, Sum>>()

  for (const { student, assessment, score } of grades) {
    if (typeof assessment !== 'object' || !assessment.maxScore || !assessment.weight) continue
    const studentId = typeof student === 'object' ? student.id : student
    const assignment = assessment.teachingAssignment
    const assignmentId = typeof assignment === 'object' ? assignment.id : assignment

    const subjects = byStudent.get(studentId) ?? new Map<string, Sum>()
    const value = (score / assessment.maxScore) * 10
    subjects.set(assignmentId, add(subjects.get(assignmentId), value, assessment.weight))
    byStudent.set(studentId, subjects)
  }

  const students = [...byStudent].map(([student, subjects]) => {
    let cr: Sum | undefined
    for (const [assignmentId, { total, weight }] of subjects) {
      cr = add(cr, total / weight, workloads.get(assignmentId) ?? 0)
    }
    return { student, cr: cr!.total / cr!.weight }
  })

  const crm = students.length ? students.reduce((sum, s) => sum + s.cr, 0) / students.length : null

  return {
    crm: crm === null ? null : round(crm),
    students: students.map((s) => ({ ...s, cr: round(s.cr) })),
  }
}
