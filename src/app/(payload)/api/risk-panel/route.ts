import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getUser, relId } from '@/../lib/access'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings'
import { calculateAverage } from '@@/domains/governance/domain/average-rule'
import { round1 } from '@@/domains/shared/kernel/rounding'

export async function GET(req: Request) {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  const u = getUser(user)
  if (!u || (u.role !== 'administrator' && u.role !== 'teacher')) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  const settings = await getAcademicSettings(payload)

  const alertsRes = await payload.find({
    collection: 'risk-alerts',
    depth: 2,
    limit: 500,
    sort: '-updatedAt',
    overrideAccess: false,
    user,
  })

  const byClass = new Map<string, any>()
  for (const doc of alertsRes.docs as any[]) {
    const ta = doc.teachingAssignment && typeof doc.teachingAssignment === 'object' ? doc.teachingAssignment : null
    const schoolClass = ta?.schoolClass && typeof ta.schoolClass === 'object' ? ta.schoolClass : null
    const subject = ta?.subject && typeof ta.subject === 'object' ? ta.subject : null
    const classId = relId(schoolClass) || 'sem-turma'
    const item = byClass.get(classId) || {
      classId,
      className: schoolClass?.name || 'Sem turma',
      total: 0, open: 0, confirmed: 0, dismissed: 0, average: 0, absence: 0,
      subjects: new Set<string>(),
    }
    item.total += 1
    item[doc.status] = (item[doc.status] || 0) + 1
    if (doc.criterion === 'average') item.average += 1
    if (doc.criterion === 'absence') item.absence += 1
    if (subject?.name) item.subjects.add(subject.name)
    byClass.set(classId, item)
  }

  // Performance by teaching assignment (class/subject) for visible scope
  const assignmentsRes = await payload.find({
    collection: 'teaching-assignments',
    depth: 1,
    limit: 500,
    sort: 'schoolClass',
    overrideAccess: false,
    user,
  })

  const performance = [] as any[]
  for (const a of assignmentsRes.docs as any[]) {
    const subject = a.subject && typeof a.subject === 'object' ? a.subject : null
    const schoolClass = a.schoolClass && typeof a.schoolClass === 'object' ? a.schoolClass : null
    const teacher = a.teacher && typeof a.teacher === 'object' ? a.teacher : null

    const gradesRes = await payload.find({
      collection: 'grades',
      where: { 'assessment.teachingAssignment': { equals: String(a.id) } },
      depth: 1,
      limit: 1000,
      overrideAccess: true,
    })
    const byStudent = new Map<string, { name: string; grades: { score: number; maxScore: number; weight: number; appliedOn?: string | null }[] }>()
    for (const g of gradesRes.docs as any[]) {
      const sid = relId(g.student)
      if (!sid) continue
      const sname = g.student && typeof g.student === 'object' ? g.student.name : sid
      const row = byStudent.get(sid) || { name: sname || sid, grades: [] as { score: number; maxScore: number; weight: number; appliedOn?: string | null }[] }
      const assessment = g.assessment && typeof g.assessment === 'object' ? g.assessment : null
      row.grades.push({
        score: typeof g.score === 'number' ? g.score : Number(g.score),
        maxScore: typeof assessment?.maxScore === 'number' ? assessment.maxScore : 10,
        weight: typeof assessment?.weight === 'number' ? assessment.weight : 1,
        appliedOn: assessment?.appliedOn ?? null,
      })
      byStudent.set(sid, row)
    }

    const studentAverages = [...byStudent.entries()].map(([studentId, row]) => ({
      studentId,
      name: row.name,
      average: (() => { const v = calculateAverage(row.grades, settings.averageCalculationRule); return v == null ? null : round1(v) })(),
    })).filter((s) => s.average !== null)

    const classAverage = studentAverages.length
      ? round1(studentAverages.reduce((sum, s) => sum + (s.average || 0), 0) / studentAverages.length)
      : null

    const attendanceRes = await payload.find({
      collection: 'attendance',
      where: { teachingAssignment: { equals: String(a.id) } },
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    })
    const totalLessons = attendanceRes.docs.length
    const absences = (attendanceRes.docs as any[]).filter((x) => !x.present).length
    const attendanceRate = totalLessons ? round1(((totalLessons - absences) / totalLessons) * 100) : null

    performance.push({
      assignmentId: String(a.id),
      className: schoolClass?.name || '—',
      subjectName: subject?.name || '—',
      teacherName: teacher?.name || '—',
      studentsWithGrades: studentAverages.length,
      classAverage,
      attendanceRate,
      belowAverageCount: studentAverages.filter((s) => (s.average ?? 0) < settings.minAverage).length,
    })
  }

  // Aggregated by race/color (no individual identification) - admin only
  let raceSummary: any[] = []
  if (u.role === 'administrator') {
    const students = await payload.find({ collection: 'users', where: { role: { equals: 'student' } }, limit: 1000, depth: 0, overrideAccess: true })
    const atRiskStudents = new Set<string>()
    for (const a of alertsRes.docs as any[]) {
      if (a.status === 'open' || a.status === 'confirmed') atRiskStudents.add(String(relId(a.student)))
    }
    const raceMap = new Map<string, { raceColor: string; students: number; withOpenOrConfirmedAlert: number }>()
    for (const s of students.docs as any[]) {
      const race = s.raceColor || 'nao_declarada'
      const row = raceMap.get(race) || { raceColor: race, students: 0, withOpenOrConfirmedAlert: 0 }
      row.students += 1
      if (atRiskStudents.has(String(s.id))) row.withOpenOrConfirmedAlert += 1
      raceMap.set(race, row)
    }
    raceSummary = [...raceMap.values()].map((r) => ({
      ...r,
      percentAtRisk: r.students ? Math.round((r.withOpenOrConfirmedAlert / r.students) * 1000) / 10 : 0,
    }))
  }

  return NextResponse.json({
    limits: { minAverage: settings.minAverage, maxAbsence: settings.maxAbsence, averageRule: settings.averageCalculationRule },
    classes: [...byClass.values()].map((c) => ({ ...c, subjects: [...c.subjects].sort((a:string,b:string)=>a.localeCompare(b,'pt-BR')) }))
      .sort((a,b)=>a.className.localeCompare(b.className,'pt-BR')),
    recentAlerts: (alertsRes.docs as any[]).slice(0, 20).map((a) => ({
      id: String(a.id),
      status: a.status,
      criterion: a.criterion,
      observed: a.observed,
      studentName: a.student?.name || 'Aluno',
      className: a.teachingAssignment?.schoolClass?.name || '—',
      subjectName: a.teachingAssignment?.subject?.name || '—',
      updatedAt: a.updatedAt,
    })),
    performance,
    raceSummary,
  })
}
