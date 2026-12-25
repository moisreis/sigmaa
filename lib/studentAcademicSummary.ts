import type { Payload } from 'payload'
import { relId } from './access'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings'
import { calculateAverage, type AverageRule } from '@@/domains/governance/domain/average-rule'
import { round1 } from '@@/domains/shared/kernel/rounding'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import { toDateOnly } from '@@/domains/shared/kernel/date-only'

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
  alerts: Array<{
    id: string
    criterion: 'average' | 'absence'
    observed: number
    status: 'open' | 'confirmed' | 'dismissed'
    justification?: string | null
  }>
}

export type PeriodEvolutionPoint = {
  periodId: string
  periodName: string
  average: number | null
}

export async function getStudentSubjectSummaries(payload: Payload, studentId: string): Promise<{
  rule: AverageRule
  subjects: SubjectSummary[]
  periodEvolution: PeriodEvolutionPoint[]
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

  if (!schoolClassId) return { rule: settings.averageCalculationRule, subjects: [], periodEvolution: [] }

  const [assignmentsRes, periodsRes] = await Promise.all([
    payload.find({
      collection: 'teaching-assignments',
      where: { schoolClass: { equals: schoolClassId } },
      depth: 1,
      pagination: false,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'academic-periods',
      sort: 'startDate',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  const subjects: SubjectSummary[] = []

  for (const a of assignmentsRes.docs) {
    const assignment = a as any
    const subject = assignment.subject && typeof assignment.subject === 'object' ? assignment.subject : null
    const teacher = assignment.teacher && typeof assignment.teacher === 'object' ? assignment.teacher : null
    const subjectId = relId(assignment.subject)
    if (!subjectId) continue

    const [gradesRes, attendanceRes, alertsRes] = await Promise.all([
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
      payload.find({
        collection: 'risk-alerts',
        where: {
          and: [
            { student: { equals: studentId } },
            { teachingAssignment: { equals: String(assignment.id) } },
            { status: { equals: 'confirmed' } },
          ],
        },
        depth: 0,
        limit: 20,
        sort: '-updatedAt',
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
      alerts: (alertsRes.docs as any[]).map((a) => ({
        id: String(a.id),
        criterion: a.criterion,
        observed: typeof a.observed === 'number' ? a.observed : Number(a.observed),
        status: a.status,
        justification: a.justification ?? null,
      })),
    })
  }

  subjects.sort((a, b) => a.subjectName.localeCompare(b.subjectName, 'pt-BR'))

  const periodEvolution: PeriodEvolutionPoint[] = (periodsRes.docs as any[]).map((p) => {
    const start = toDateOnly(p.startDate)
    const end = toDateOnly(p.endDate)
    const periodGrades = subjects.flatMap((s) =>
      s.grades
        .filter((g) => {
          if (!g.appliedOn) return false
          const d = toDateOnly(g.appliedOn)
          return d >= start && d <= end
        })
        .map((g) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })),
    )
    const avg = calculateAverage(periodGrades, settings.averageCalculationRule)
    return { periodId: String(p.id), periodName: p.name || String(p.year || ''), average: avg == null ? null : round1(avg) }
  })

  return { rule: settings.averageCalculationRule, subjects, periodEvolution }
}
