import 'server-only'
import type { Payload } from 'payload'
import { getUser } from '@@/domains/shared/authorization/access-policies'
import { relId } from '@@/domains/shared/kernel/relation-id'

/**
 * @summary
 * Ensures the authenticated user may issue documents for a given student.
 *
 * @param args - Payload instance, raw authenticated user and student ID.
 * @returns True when authorized, false otherwise.
 *
 * @example
 * ```ts
 * const allowed = await assertDocumentAccess({ payload, user, studentId: '3' })
 * ```
 */
export async function assertDocumentAccess(args: {
  payload: Payload
  user: unknown
  studentId: string
}): Promise<boolean> {
  const u = getUser(args.user)
  if (!u) return false
  if (u.role === 'administrator' || u.role === 'teacher') return true
  if (u.role === 'student') return String(u.id) === String(args.studentId)
  if (u.role === 'guardian') {
    const student = await args.payload
      .findByID({
        collection: 'users',
        id: args.studentId,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)
    const guardianIds = Array.isArray((student as any)?.guardians)
      ? (student as any).guardians.map((g: unknown) => relId(g))
      : []
    return guardianIds.includes(String(u.id))
  }
  return false
}
