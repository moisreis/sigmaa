import 'server-only'
import { APIError, type Payload } from 'payload'
import { getUser } from '@@/domains/shared/authorization/access-policies'
import { relId } from '@@/domains/shared/kernel/relation-id'

/**
 * @summary
 * Ensures an authenticated staff member owns (or administers) an exam.
 *
 * Teachers may only act on exams whose teaching assignment they own.
 *
 * @param args - Payload instance, raw authenticated user and exam document.
 * @returns The normalized authenticated user.
 * @throws {APIError} When the actor is unauthenticated or does not own the exam.
 *
 * @example
 * ```ts
 * const actor = await assertExamAccess({ payload, user, exam })
 * ```
 */
export async function assertExamAccess(args: {
  payload: Payload
  user: unknown
  exam: Record<string, any>
}) {
  const actor = getUser(args.user)
  if (!actor || (actor.role !== 'administrator' && actor.role !== 'teacher')) {
    throw new APIError('Não autorizado.', 401)
  }
  if (actor.role === 'administrator') return actor

  const assessment =
    args.exam.assessment && typeof args.exam.assessment === 'object' ? args.exam.assessment : null
  const assignmentRef = assessment?.teachingAssignment
  let teacherRef: unknown = assignmentRef && typeof assignmentRef === 'object' ? assignmentRef.teacher : null

  if (!teacherRef && relId(assignmentRef)) {
    const assignment = await args.payload.findByID({
      collection: 'teaching-assignments',
      id: relId(assignmentRef)!,
      depth: 0,
      overrideAccess: true,
    })
    teacherRef = (assignment as Record<string, any>).teacher
  }

  if (relId(teacherRef) !== String(actor.id)) {
    throw new APIError('Você não tem permissão sobre esta prova.', 403)
  }

  return actor
}
