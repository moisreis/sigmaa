import 'server-only'
import type { Payload } from 'payload'
import { calculateAttendancePercentage, type AverageAttendanceResult } from '../domain/attendance'

/**
 * @summary
 * Loads all attendance records of a student and summarizes presence.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @returns Presence count, total lessons and average percentage.
 *
 * @example
 * ```ts
 * const attendance = await getAverageAttendance(payload, '1')
 * ```
 */
export async function getAverageAttendance(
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

  return calculateAttendancePercentage(docs as Array<{ present: boolean }>)
}
