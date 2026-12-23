import type { Payload } from 'payload'

export type AverageAttendanceResult = {
  percentage: number | null
  present: number
  total: number
}

const round = (value: number) => Math.round(value * 10) / 10

/**
 * Average attendance for a student across all attendance records
 * (all classes / all disciplines).
 */
export async function calculateAverageAttendance(
  payload: Payload,
  studentId: string,
): Promise<AverageAttendanceResult> {
  const { docs } = await payload.find({
    collection: 'attendance',
    where: { student: { equals: studentId } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  const total = docs.length
  const present = docs.filter((record) => Boolean(record.present)).length
  const percentage = total > 0 ? round((present / total) * 100) : null

  return { percentage, present, total }
}
