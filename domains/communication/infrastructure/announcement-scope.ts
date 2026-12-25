import 'server-only'
import type { PayloadRequest, Where } from 'payload'
import { getUser } from '@@/domains/shared/authorization/access-policies'
import { relId } from '@@/domains/shared/kernel/relation-id'
import { findStudentsForGuardian } from './notification-repository'

/**
 * @summary
 * Resolves the announcement read filter for the authenticated user.
 *
 * Students and guardians only see announcements of their active class(es).
 *
 * @param req - Payload request.
 * @returns `true` for staff, a `Where` filter for students/guardians, or `false`.
 *
 * @example
 * ```ts
 * const scope = await getAnnouncementReadScope(req)
 * ```
 */
export async function getAnnouncementReadScope(req: PayloadRequest): Promise<Where | boolean> {
  const u = getUser(req.user)
  if (!u) return false
  if (u.role === 'administrator' || u.role === 'teacher') return true

  if (u.role === 'student') {
    const enrollments = await req.payload.find({
      collection: 'enrollments',
      where: { and: [{ student: { equals: u.id } }, { status: { equals: 'enrolled' } }] },
      limit: 1,
      sort: '-createdAt',
      depth: 0,
      overrideAccess: true,
      req,
    })
    const classId =
      relId((enrollments.docs[0] as any)?.schoolClass) || relId((req.user as any)?.schoolClass)
    return classId ? ({ class: { equals: classId } } as Where) : false
  }

  if (u.role === 'guardian') {
    const students = await findStudentsForGuardian({ payload: req.payload, guardianId: String(u.id) })
    const classIds = new Set<string>()
    for (const s of students) {
      const enrollments = await req.payload.find({
        collection: 'enrollments',
        where: { and: [{ student: { equals: s.id } }, { status: { equals: 'enrolled' } }] },
        limit: 1,
        sort: '-createdAt',
        depth: 0,
        overrideAccess: true,
        req,
      })
      const classId = relId((enrollments.docs[0] as any)?.schoolClass) || relId(s.schoolClass)
      if (classId) classIds.add(classId)
    }
    return classIds.size ? ({ class: { in: [...classIds] } } as Where) : false
  }

  return false
}
