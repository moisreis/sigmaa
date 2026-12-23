import type { PayloadRequest } from 'payload'

const MIN_LESSONS = 4 // avoids "100% absent" after a single class

export async function evaluateRisk(
  req: PayloadRequest,
  student: string,
  teachingAssignment: string,
) {
  const { payload } = req
  const {
    docs: [school],
  } = await payload.find({ collection: 'institutions', limit: 1, req })

  const { docs: grades } = await payload.find({
    collection: 'grades',
    where: {
      student: { equals: student },
      'assessment.teachingAssignment': { equals: teachingAssignment },
    },
    depth: 1,
    pagination: false,
    req,
  })
  let total = 0
  let weights = 0
  for (const { score, assessment } of grades) {
    if (typeof assessment !== 'object' || !assessment.maxScore) continue
    total += (score / assessment.maxScore) * 10 * assessment.weight
    weights += assessment.weight
  }

  const { docs: lessons } = await payload.find({
    collection: 'attendance',
    where: { student: { equals: student }, teachingAssignment: { equals: teachingAssignment } },
    depth: 0,
    pagination: false,
    req,
  })
  const absence = (lessons.filter((l) => !l.present).length / (lessons.length || 1)) * 100
  const average = weights ? total / weights : null

  const results = [
    {
      criterion: 'average' as const,
      observed: average ?? 0,
      atRisk: average !== null && average < (school?.minAverage ?? 6),
    },
    {
      criterion: 'absence' as const,
      observed: absence,
      atRisk: lessons.length >= MIN_LESSONS && absence > (school?.maxAbsence ?? 25),
    },
  ]

  for (const { criterion, observed, atRisk } of results) {
    const {
      docs: [alert],
    } = await payload.find({
      collection: 'risk-alerts',
      where: {
        student: { equals: student },
        teachingAssignment: { equals: teachingAssignment },
        criterion: { equals: criterion },
      },
      depth: 0,
      limit: 1,
      req,
    })
    const value = Math.round(observed * 10) / 10

    if (!alert && atRisk) {
      await payload.create({
        collection: 'risk-alerts',
        data: { student, teachingAssignment, criterion, observed: value, status: 'open' },
        req,
      })
    } else if (alert?.status === 'open') {
      // Reviewed alerts are left untouched
      if (atRisk)
        await payload.update({
          collection: 'risk-alerts',
          id: alert.id,
          data: { observed: value },
          req,
        })
      else await payload.delete({ collection: 'risk-alerts', id: alert.id, req })
    }
  }
}
