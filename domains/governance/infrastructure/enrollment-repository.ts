import 'server-only'
import type { Payload, PayloadRequest } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id'

/**
 * @summary
 * Finds the active enrollment of a student.
 *
 * @param args - Payload instance, student ID and optional request.
 * @returns The active enrollment document, or null.
 *
 * @example
 * ```ts
 * const enrollment = await getActiveEnrollment({ payload, studentId: '1' })
 * ```
 */
export async function getActiveEnrollment(args: {
  payload: Payload
  studentId: string
  req?: PayloadRequest
}) {
  const { payload, studentId, req } = args
  const res = await payload.find({
    collection: 'enrollments',
    where: {
      and: [{ student: { equals: studentId } }, { status: { equals: 'enrolled' } }],
    },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return res.docs[0] ?? null
}

/**
 * @summary
 * Resolves the student's current school class from its active enrollment.
 *
 * @param args - Payload instance, student ID, optional request and fallback class.
 * @returns The school class ID, or null when unresolved.
 *
 * @example
 * ```ts
 * const classId = await resolveCurrentSchoolClassId({ payload, studentId: '1' })
 * ```
 */
export async function resolveCurrentSchoolClassId(args: {
  payload: Payload
  studentId: string
  req?: PayloadRequest
  fallbackSchoolClass?: unknown
}) {
  const active = await getActiveEnrollment({
    payload: args.payload,
    studentId: args.studentId,
    req: args.req,
  })
  const fromEnrollment = relId(active?.schoolClass)
  if (fromEnrollment) return fromEnrollment
  return relId(args.fallbackSchoolClass)
}
