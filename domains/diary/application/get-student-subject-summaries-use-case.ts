import type { Payload } from 'payload'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings-use-case'
import { findAcademicPeriods } from '@@/domains/governance/infrastructure/academic-period-repository'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import type { AverageRule } from '@@/domains/governance/domain/average-rule-domain'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { buildPeriodEvolution } from '@@/domains/performance/domain/period-evolution-domain'
import {
  buildSubjectSummary,
  type AlertItem,
  type GradeItem,
  type PeriodEvolutionPoint,
  type SubjectSummary,
} from '../domain/subject-summary-domain'
import {
  findAssignmentConfirmedAlerts,
  findAssignmentAttendance,
  findAssignmentGrades,
  findAssignmentsForSchoolClass,
} from '../infrastructure/diary-repository'

/**
 * @summary
 * Builds the student's subject summaries and period evolution.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @returns Institution rule, subject summaries and period evolution.
 *
 * @example
 * ```ts
 * const summary = await getStudentSubjectSummaries(payload, '1')
 * ```
 */
export async function getStudentSubjectSummaries(
  payload: Payload,
  studentId: string,
): Promise<{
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

  if (!schoolClassId) {
    return { rule: settings.averageCalculationRule, subjects: [], periodEvolution: [] }
  }

  const [assignments, periods] = await Promise.all([
    findAssignmentsForSchoolClass(payload, schoolClassId),
    findAcademicPeriods({ payload }),
  ])

  const subjects: SubjectSummary[] = []

  for (const assignment of assignments) {
    const subject = assignment.subject && typeof assignment.subject === 'object' ? assignment.subject : null
    const teacher = assignment.teacher && typeof assignment.teacher === 'object' ? assignment.teacher : null
    const subjectId = relId(assignment.subject)
    if (!subjectId) continue

    const assignmentId = String(assignment.id)
    const [gradesRes, attendanceRes, alertsRes] = await Promise.all([
      findAssignmentGrades(payload, studentId, assignmentId),
      findAssignmentAttendance(payload, studentId, assignmentId),
      findAssignmentConfirmedAlerts(payload, studentId, assignmentId),
    ])

    const gradeItems: GradeItem[] = gradesRes.map((g) => {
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

    const alertItems: AlertItem[] = alertsRes.map((a) => ({
      id: String(a.id),
      criterion: a.criterion,
      observed: typeof a.observed === 'number' ? a.observed : Number(a.observed),
      status: a.status,
      justification: a.justification ?? null,
    }))

    subjects.push(
      buildSubjectSummary({
        assignmentId,
        subjectId,
        subjectName: subject?.name || 'Disciplina',
        teacherName: teacher?.name || 'Professor não definido',
        rule: settings.averageCalculationRule,
        grades: gradeItems,
        attendance: attendanceRes as Array<{ present: boolean }>,
        alerts: alertItems,
      }),
    )
  }

  subjects.sort((a, b) => a.subjectName.localeCompare(b.subjectName, 'pt-BR'))

  const periodEvolution = buildPeriodEvolution({
    periods,
    subjects,
    rule: settings.averageCalculationRule,
  })

  return { rule: settings.averageCalculationRule, subjects, periodEvolution }
}
