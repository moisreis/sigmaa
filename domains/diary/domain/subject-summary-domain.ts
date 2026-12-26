import { calculateAverage, type AverageRule } from '@@/domains/governance/domain/average-rule-domain'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'
import { percentageFromLessons } from './attendance-domain'

export type GradeItem = {
  id: string
  title: string
  score: number
  maxScore: number
  weight: number
  appliedOn?: string | null
}

export type AlertItem = {
  id: string
  criterion: 'average' | 'absence'
  observed: number
  status: 'open' | 'confirmed' | 'dismissed'
  justification?: string | null
}

export type SubjectSummary = {
  assignmentId: string
  subjectId: string
  subjectName: string
  teacherName: string
  average: number | null
  attendancePercentage: number | null
  absences: number
  lessons: number
  grades: GradeItem[]
  alerts: AlertItem[]
}

export type PeriodEvolutionPoint = {
  periodId: string
  periodName: string
  average: number | null
}

/**
 * @summary
 * Builds the academic summary of a subject from grades, attendance and alerts.
 *
 * @param args - Assignment/subject identity, rule and collected records.
 * @returns The computed subject summary.
 *
 * @example
 * ```ts
 * buildSubjectSummary({ assignmentId: '1', subjectId: '2', ... })
 * ```
 */
export function buildSubjectSummary(args: {
  assignmentId: string
  subjectId: string
  subjectName: string
  teacherName: string
  rule: AverageRule
  grades: GradeItem[]
  attendance: Array<{ present: boolean }>
  alerts: AlertItem[]
}): SubjectSummary {
  const average = calculateAverage(
    args.grades.map((g) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })),
    args.rule,
  )

  const lessons = args.attendance.length
  const absences = args.attendance.filter((r) => !r.present).length

  return {
    assignmentId: args.assignmentId,
    subjectId: args.subjectId,
    subjectName: args.subjectName,
    teacherName: args.teacherName,
    average: average === null ? null : round1(average),
    attendancePercentage: percentageFromLessons(lessons, absences),
    absences,
    lessons,
    grades: args.grades,
    alerts: args.alerts,
  }
}
