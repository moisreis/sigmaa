import 'server-only'
import type { Payload } from 'payload'

/**
 * @summary
 * Finds teaching assignments linked to a school class.
 *
 * @param payload - Initialized Payload instance.
 * @param schoolClassId - School class ID.
 * @returns Teaching assignment documents.
 *
 * @example
 * ```ts
 * const assignments = await findAssignmentsForSchoolClass(payload, '3')
 * ```
 */
export async function findAssignmentsForSchoolClass(payload: Payload, schoolClassId: string) {
  const res = await payload.find({
    collection: 'teaching-assignments',
    where: { schoolClass: { equals: schoolClassId } },
    depth: 1,
    pagination: false,
    overrideAccess: true,
  })
  return res.docs as Array<Record<string, any>>
}

/**
 * @summary
 * Finds grades of a student for a teaching assignment.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @param assignmentId - Teaching assignment ID.
 * @returns Grade documents with populated assessments.
 *
 * @example
 * ```ts
 * const grades = await findAssignmentGrades(payload, '1', '2')
 * ```
 */
export async function findAssignmentGrades(
  payload: Payload,
  studentId: string,
  assignmentId: string,
) {
  const res = await payload.find({
    collection: 'grades',
    where: {
      and: [
        { student: { equals: studentId } },
        { 'assessment.teachingAssignment': { equals: assignmentId } },
      ],
    },
    depth: 1,
    limit: 200,
    sort: '-createdAt',
    overrideAccess: true,
  })
  return res.docs as Array<Record<string, any>>
}

/**
 * @summary
 * Finds attendance records of a student for a teaching assignment.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @param assignmentId - Teaching assignment ID.
 * @returns Attendance documents.
 *
 * @example
 * ```ts
 * const records = await findAssignmentAttendance(payload, '1', '2')
 * ```
 */
export async function findAssignmentAttendance(
  payload: Payload,
  studentId: string,
  assignmentId: string,
) {
  const res = await payload.find({
    collection: 'attendance',
    where: {
      and: [
        { student: { equals: studentId } },
        { teachingAssignment: { equals: assignmentId } },
      ],
    },
    depth: 0,
    limit: 500,
    sort: '-date',
    overrideAccess: true,
  })
  return res.docs as Array<Record<string, any>>
}

/**
 * @summary
 * Finds confirmed risk alerts of a student for a teaching assignment.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @param assignmentId - Teaching assignment ID.
 * @returns Confirmed risk alert documents.
 *
 * @example
 * ```ts
 * const alerts = await findAssignmentConfirmedAlerts(payload, '1', '2')
 * ```
 */
export async function findAssignmentConfirmedAlerts(
  payload: Payload,
  studentId: string,
  assignmentId: string,
) {
  const res = await payload.find({
    collection: 'risk-alerts',
    where: {
      and: [
        { student: { equals: studentId } },
        { teachingAssignment: { equals: assignmentId } },
        { status: { equals: 'confirmed' } },
      ],
    },
    depth: 0,
    limit: 20,
    sort: '-updatedAt',
    overrideAccess: true,
  })
  return res.docs as Array<Record<string, any>>
}
