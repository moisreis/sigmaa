import { calculateAverage, type AverageRule } from '@@/domains/governance/domain/average-rule-domain'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'

export type ClassAlertSummary = {
  classId: string
  className: string
  total: number
  open: number
  confirmed: number
  dismissed: number
  average: number
  absence: number
  subjects: string[]
}

export type RecentAlertSummary = {
  id: string
  status: string
  criterion: string
  observed: number
  studentName: string
  className: string
  subjectName: string
  updatedAt?: string
}

export type AssignmentPerformanceSummary = {
  assignmentId: string
  className: string
  subjectName: string
  teacherName: string
  studentsWithGrades: number
  classAverage: number | null
  attendanceRate: number | null
  belowAverageCount: number
}

export type RaceAggregate = {
  raceColor: string
  students: number
  withOpenOrConfirmedAlert: number
  percentAtRisk: number
}

/**
 * @summary
 * Aggregates risk alerts by school class.
 *
 * @param alerts - Populated risk alert documents.
 * @returns Class-level alert counters sorted by class name.
 *
 * @example
 * ```ts
 * aggregateAlertsByClass(alerts)
 * ```
 */
export function aggregateAlertsByClass(alerts: Array<Record<string, any>>): ClassAlertSummary[] {
  const byClass = new Map<string, any>()

  for (const doc of alerts) {
    const ta = doc.teachingAssignment && typeof doc.teachingAssignment === 'object' ? doc.teachingAssignment : null
    const schoolClass = ta?.schoolClass && typeof ta.schoolClass === 'object' ? ta.schoolClass : null
    const subject = ta?.subject && typeof ta.subject === 'object' ? ta.subject : null
    const classId = relId(schoolClass) || 'sem-turma'
    const item = byClass.get(classId) || {
      classId,
      className: schoolClass?.name || 'Sem turma',
      total: 0,
      open: 0,
      confirmed: 0,
      dismissed: 0,
      average: 0,
      absence: 0,
      subjects: new Set<string>(),
    }
    item.total += 1
    item[doc.status] = (item[doc.status] || 0) + 1
    if (doc.criterion === 'average') item.average += 1
    if (doc.criterion === 'absence') item.absence += 1
    if (subject?.name) item.subjects.add(subject.name)
    byClass.set(classId, item)
  }

  return [...byClass.values()]
    .map((c) => ({ ...c, subjects: [...c.subjects].sort((a: string, b: string) => a.localeCompare(b, 'pt-BR')) }))
    .sort((a, b) => a.className.localeCompare(b.className, 'pt-BR'))
}

/**
 * @summary
 * Projects risk alerts into recent-activity rows.
 *
 * @param alerts - Populated risk alert documents.
 * @returns Recent alert summaries.
 *
 * @example
 * ```ts
 * mapRecentAlerts(alerts)
 * ```
 */
export function mapRecentAlerts(alerts: Array<Record<string, any>>): RecentAlertSummary[] {
  return alerts.slice(0, 20).map((a) => ({
    id: String(a.id),
    status: a.status,
    criterion: a.criterion,
    observed: a.observed,
    studentName: a.student?.name || 'Aluno',
    className: a.teachingAssignment?.schoolClass?.name || '—',
    subjectName: a.teachingAssignment?.subject?.name || '—',
    updatedAt: a.updatedAt,
  }))
}

/**
 * @summary
 * Computes class performance for a teaching assignment.
 *
 * @param args - Assignment, student grades, attendance and institution settings.
 * @returns Performance indicators for the assignment.
 *
 * @example
 * ```ts
 * computeAssignmentPerformance({ assignment, grades, attendance, settings })
 * ```
 */
export function computeAssignmentPerformance(args: {
  assignment: Record<string, any>
  grades: Array<Record<string, any>>
  attendance: Array<{ present: boolean }>
  settings: { averageCalculationRule: AverageRule; minAverage: number }
}): AssignmentPerformanceSummary {
  const { assignment, grades, attendance, settings } = args
  const subject = assignment.subject && typeof assignment.subject === 'object' ? assignment.subject : null
  const schoolClass = assignment.schoolClass && typeof assignment.schoolClass === 'object' ? assignment.schoolClass : null
  const teacher = assignment.teacher && typeof assignment.teacher === 'object' ? assignment.teacher : null

  const byStudent = new Map<
    string,
    { name: string; grades: Array<{ score: number; maxScore: number; weight: number }> }
  >()
  for (const g of grades) {
    const sid = relId(g.student)
    if (!sid) continue
    const sname = g.student && typeof g.student === 'object' ? g.student.name : sid
    const row: { name: string; grades: Array<{ score: number; maxScore: number; weight: number }> } =
      byStudent.get(sid) || { name: sname || sid, grades: [] }
    const assessment = g.assessment && typeof g.assessment === 'object' ? g.assessment : null
    row.grades.push({
      score: typeof g.score === 'number' ? g.score : Number(g.score),
      maxScore: typeof assessment?.maxScore === 'number' ? assessment.maxScore : 10,
      weight: typeof assessment?.weight === 'number' ? assessment.weight : 1,
    })
    byStudent.set(sid, row)
  }

  const studentAverages = [...byStudent.values()]
    .map((row) => {
      const v = calculateAverage(row.grades, settings.averageCalculationRule)
      return v == null ? null : round1(v)
    })
    .filter((v): v is number => v !== null)

  const classAverage = studentAverages.length
    ? round1(studentAverages.reduce((sum, v) => sum + v, 0) / studentAverages.length)
    : null

  const totalLessons = attendance.length
  const absences = attendance.filter((x) => !x.present).length
  const attendanceRate = totalLessons ? round1(((totalLessons - absences) / totalLessons) * 100) : null

  return {
    assignmentId: String(assignment.id),
    className: schoolClass?.name || '—',
    subjectName: subject?.name || '—',
    teacherName: teacher?.name || '—',
    studentsWithGrades: studentAverages.length,
    classAverage,
    attendanceRate,
    belowAverageCount: studentAverages.filter((v) => v < settings.minAverage).length,
  }
}

/**
 * @summary
 * Computes aggregated, non-identifying race/color risk indicators.
 *
 * Restricted to administrators; never used as an individual risk criterion.
 *
 * @param args - Student documents and risk alerts.
 * @returns Aggregated race/color rows.
 *
 * @example
 * ```ts
 * computeRaceSummary({ students, alerts })
 * ```
 */
export function computeRaceSummary(args: {
  students: Array<Record<string, any>>
  alerts: Array<Record<string, any>>
}): RaceAggregate[] {
  const atRiskStudents = new Set<string>()
  for (const a of args.alerts) {
    if (a.status === 'open' || a.status === 'confirmed') {
      atRiskStudents.add(String(relId(a.student)))
    }
  }

  const raceMap = new Map<string, { raceColor: string; students: number; withOpenOrConfirmedAlert: number }>()
  for (const s of args.students) {
    const race = s.raceColor || 'nao_declarada'
    const row = raceMap.get(race) || { raceColor: race, students: 0, withOpenOrConfirmedAlert: 0 }
    row.students += 1
    if (atRiskStudents.has(String(s.id))) row.withOpenOrConfirmedAlert += 1
    raceMap.set(race, row)
  }

  return [...raceMap.values()].map((r) => ({
    ...r,
    percentAtRisk: r.students ? Math.round((r.withOpenOrConfirmedAlert / r.students) * 1000) / 10 : 0,
  }))
}
