import type { Payload } from 'payload'
import { relId } from './access'
import { calculateAverage, getAcademicSettings, round1, type AverageRule } from './gradeCalculation'
import { resolveCurrentSchoolClassId } from './academic'

export type SubjectSummary = {
  assignmentId: string
  subjectId: string
  subjectName: string
  teacherName: string
  average: number | null
  attendancePercentage: number | null
  absences: number
  lessons: number
  grades: Array<{
    id: string
    title: string
    score: number
    maxScore: number
    weight: number
    appliedOn?: string | null
  }>
}

export async function getStudentSubjectSummaries(payload: Payload, studentId: string): Promise<{
  rule: AverageRule
  subjects: SubjectSummary[]
}> {
  const student = await payload.findByID({
    collection: 'users',
    id: studentId,
    depth: 0,
    overrideAccess: true,
  })
  const schoolClassId = await resolveCurrentSchoolClassId({
    payload,
    studentId,
    fallbackSchoolClass: (student as { schoolClass?: unknown }).schoolClass,
  })
  const settings = await getAcademicSettings(payload)

  if (!schoolClassId) return { rule: settings.averageCalculationRule, subjects: [] }

  const assignmentsRes = await payload.find({
    collection: 'teaching-assignments',
    where: { schoolClass: { equals: schoolClassId } },
    depth: 1,
    pagination: false,
    overrideAccess: true,
  })

  const subjects: SubjectSummary[] = []

  for (const a of assignmentsRes.docs) {
    const assignment = a as any
    const subject = assignment.subject && typeof assignment.subject === 'object' ? assignment.subject : null
    const teacher = assignment.teacher && typeof assignment.teacher === 'object' ? assignment.teacher : null
    const subjectId = relId(assignment.subject)
    if (!subjectId) continue

    const [gradesRes, attendanceRes] = await Promise.all([
      payload.find({
        collection: 'grades',
        where: {
          and: [
            { student: { equals: studentId } },
            { 'assessment.teachingAssignment': { equals: String(assignment.id) } },
          ],
        },
        depth: 1,
        limit: 200,
        sort: '-createdAt',
        overrideAccess: true,
      }),
      payload.find({
        collection: 'attendance',
        where: {
          and: [
            { student: { equals: studentId } },
            { teachingAssignment: { equals: String(assignment.id) } },
          ],
        },
        depth: 0,
        limit: 500,
        sort: '-date',
        overrideAccess: true,
      }),
    ])

    const gradeItems = gradesRes.docs.map((g: any) => {
      const assessment = g.assessment && typeof g.assessment === 'object' ? g.assessment : null
      return {
        id: String(g.id),
        title: assessment?.title || 'Avaliação',
        score: typeof g.score === 'number' ? g.score : Number(g.score),
        maxScore: typeof assessment?.maxScore === 'number' ? assessment.maxScore : 10,
        weight: typeof assessment?.weight === 'number' ? assessment.weight : 1,
        appliedOn: assessment?.appliedOn ?? null,
      }
    })

    const average = calculateAverage(
      gradeItems.map((g) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })),
      settings.averageCalculationRule,
    )

    const lessons = attendanceRes.docs.length
    const absences = attendanceRes.docs.filter((r: any) => !r.present).length
    const attendancePercentage = lessons > 0 ? round1(((lessons - absences) / lessons) * 100) : null

    subjects.push({
      assignmentId: String(assignment.id),
      subjectId,
      subjectName: subject?.name || 'Disciplina',
      teacherName: teacher?.name || 'Professor não definido',
      average: average === null ? null : round1(average),
      attendancePercentage,
      absences,
      lessons,
      grades: gradeItems,
    })
  }

  subjects.sort((a, b) => a.subjectName.localeCompare(b.subjectName, 'pt-BR'))
  return { rule: settings.averageCalculationRule, subjects }
}
