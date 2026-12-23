import type { PayloadRequest } from 'payload'
import { relId } from './access'

const MIN_LESSONS = 4 // evita "100% de falta" após uma única aula

type RiskCriterion = 'average' | 'absence'

export async function evaluateRisk(
  req: PayloadRequest,
  student: string | number | { id?: string | number } | null | undefined,
  teachingAssignment: string | number | { id?: string | number } | null | undefined,
) {
  const studentId = relId(student)
  const teachingAssignmentId = relId(teachingAssignment)
  if (!studentId || !teachingAssignmentId) return

  const { payload } = req
  const { docs: institutionDocs } = await payload.find({
    collection: 'institutions',
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const school = institutionDocs[0]

  const { docs: grades } = await payload.find({
    collection: 'grades',
    where: {
      and: [
        { student: { equals: studentId } },
        { 'assessment.teachingAssignment': { equals: teachingAssignmentId } },
      ],
    },
    depth: 1,
    pagination: false,
    overrideAccess: true,
    req,
  })

  let total = 0
  let weights = 0
  for (const grade of grades) {
    const assessment = grade.assessment
    if (!assessment || typeof assessment !== 'object') continue
    const maxScore = typeof assessment.maxScore === 'number' ? assessment.maxScore : 0
    const weight = typeof assessment.weight === 'number' ? assessment.weight : 0
    if (maxScore <= 0 || weight <= 0) continue
    const score = typeof grade.score === 'number' ? grade.score : Number(grade.score)
    if (Number.isNaN(score)) continue
    total += (score / maxScore) * 10 * weight
    weights += weight
  }

  const { docs: lessons } = await payload.find({
    collection: 'attendance',
    where: {
      and: [
        { student: { equals: studentId } },
        { teachingAssignment: { equals: teachingAssignmentId } },
      ],
    },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })

  const absenceCount = lessons.filter((lesson) => !lesson.present).length
  const absence = (absenceCount / (lessons.length || 1)) * 100
  const average = weights > 0 ? total / weights : null

  const minAverage = typeof school?.minAverage === 'number' ? school.minAverage : 6
  const maxAbsence = typeof school?.maxAbsence === 'number' ? school.maxAbsence : 25

  const results: Array<{ criterion: RiskCriterion; observed: number; atRisk: boolean }> = [
    {
      criterion: 'average',
      observed: average ?? 0,
      atRisk: average !== null && average < minAverage,
    },
    {
      criterion: 'absence',
      observed: absence,
      atRisk: lessons.length >= MIN_LESSONS && absence > maxAbsence,
    },
  ]

  for (const { criterion, observed, atRisk } of results) {
    const { docs: alerts } = await payload.find({
      collection: 'risk-alerts',
      where: {
        and: [
          { student: { equals: studentId } },
          { teachingAssignment: { equals: teachingAssignmentId } },
          { criterion: { equals: criterion } },
        ],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
    })

    const alert = alerts[0]
    const value = Math.round(observed * 10) / 10

    if (!alert && atRisk) {
      await payload.create({
        collection: 'risk-alerts',
        data: { student: studentId, teachingAssignment: teachingAssignmentId, criterion, observed: value, status: 'open' },
        overrideAccess: true,
        req,
      })
    } else if (alert && alert.status === 'open') {
      // Alertas revisados não são alterados automaticamente.
      if (atRisk) {
        await payload.update({
          collection: 'risk-alerts',
          id: alert.id,
          data: { observed: value },
          overrideAccess: true,
          req,
        })
      } else {
        await payload.delete({
          collection: 'risk-alerts',
          id: alert.id,
          overrideAccess: true,
          req,
        })
      }
    }
  }
}
