import 'server-only'
import type { Payload, PayloadRequest } from 'payload'

/**
 * @summary
 * Finds grades of a student in a teaching assignment.
 *
 * @param args - Payload request, student ID and assignment ID.
 * @returns Grade documents with populated assessment.
 *
 * @example
 * ```ts
 * const grades = await findStudentAssignmentGrades({ req, studentId, assignmentId })
 * ```
 */
export async function findStudentAssignmentGrades(args: {
  req: PayloadRequest
  studentId: string
  assignmentId: string
}) {
  const { docs } = await args.req.payload.find({
    collection: 'grades',
    where: {
      and: [
        { student: { equals: args.studentId } },
        { 'assessment.teachingAssignment': { equals: args.assignmentId } },
      ],
    },
    depth: 1,
    pagination: false,
    overrideAccess: true,
    req: args.req,
  })
  return docs as Array<Record<string, any>>
}

/**
 * @summary
 * Finds attendance records of a student in a teaching assignment.
 *
 * @param args - Payload request, student ID and assignment ID.
 * @returns Attendance documents.
 *
 * @example
 * ```ts
 * const lessons = await findStudentAssignmentAttendance({ req, studentId, assignmentId })
 * ```
 */
export async function findStudentAssignmentAttendance(args: {
  req: PayloadRequest
  studentId: string
  assignmentId: string
}) {
  const { docs } = await args.req.payload.find({
    collection: 'attendance',
    where: {
      and: [
        { student: { equals: args.studentId } },
        { teachingAssignment: { equals: args.assignmentId } },
      ],
    },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req: args.req,
  })
  return docs as Array<{ present: boolean }>
}

/**
 * @summary
 * Finds all grades of a teaching assignment.
 *
 * @param args - Payload instance and assignment ID.
 * @returns Grade documents with populated student and assessment.
 *
 * @example
 * ```ts
 * const grades = await findAssignmentGradesForPanel({ payload, assignmentId: '2' })
 * ```
 */
export async function findAssignmentGradesForPanel(args: { payload: Payload; assignmentId: string }) {
  const { docs } = await args.payload.find({
    collection: 'grades',
    where: { 'assessment.teachingAssignment': { equals: args.assignmentId } },
    depth: 1,
    limit: 1000,
    overrideAccess: true,
  })
  return docs as Array<Record<string, any>>
}

/**
 * @summary
 * Finds all attendance records of a teaching assignment.
 *
 * @param args - Payload instance and assignment ID.
 * @returns Attendance documents.
 *
 * @example
 * ```ts
 * const lessons = await findAssignmentAttendanceForPanel({ payload, assignmentId: '2' })
 * ```
 */
export async function findAssignmentAttendanceForPanel(args: {
  payload: Payload
  assignmentId: string
}) {
  const { docs } = await args.payload.find({
    collection: 'attendance',
    where: { teachingAssignment: { equals: args.assignmentId } },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
  })
  return docs as Array<{ present: boolean }>
}

/**
 * @summary
 * Finds students for aggregated demographic reporting.
 *
 * @param args - Initialized Payload instance.
 * @returns Student user documents.
 *
 * @example
 * ```ts
 * const students = await findStudentsForAggregate({ payload })
 * ```
 */
export async function findStudentsForAggregate(args: { payload: Payload }) {
  const { docs } = await args.payload.find({
    collection: 'users',
    where: { role: { equals: 'student' } },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
  })
  return docs as Array<Record<string, any>>
}
