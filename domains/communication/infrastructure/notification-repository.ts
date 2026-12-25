import 'server-only'
import type { PayloadRequest } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id'
import type { NotificationContent } from '../domain/notification-content'

/**
 * @summary
 * Loads a student and their teaching assignment for notification context.
 *
 * @param args - Payload request, student ID and assignment ID.
 * @returns Student and assignment documents.
 *
 * @example
 * ```ts
 * const { student, assignment } = await findNotificationContext({ req, studentId, assignmentId })
 * ```
 */
export async function findNotificationContext(args: {
  req: PayloadRequest
  studentId: string
  assignmentId: string
}) {
  const { req, studentId, assignmentId } = args
  const [student, assignment] = await Promise.all([
    req.payload.findByID({ collection: 'users', id: studentId, depth: 0, overrideAccess: true, req }),
    req.payload.findByID({
      collection: 'teaching-assignments',
      id: assignmentId,
      depth: 1,
      overrideAccess: true,
      req,
    }),
  ]) as any[]
  return { student, assignment }
}

/**
 * @summary
 * Extracts guardian IDs linked to a student document.
 *
 * @param student - Populated user document.
 * @returns Guardian user IDs.
 *
 * @example
 * ```ts
 * guardianIdsForStudent(student)
 * ```
 */
export function guardianIdsForStudent(student: Record<string, any> | null): string[] {
  if (!Array.isArray(student?.guardians)) return []
  return student.guardians.map((g: unknown) => relId(g)).filter((id): id is string => Boolean(id))
}

/**
 * @summary
 * Creates one notification per guardian for a student event.
 *
 * @param args - Payload request, guardian IDs, content and student/class context.
 *
 * @example
 * ```ts
 * await createGuardianNotifications({ req, guardianIds, content, studentId, classId })
 * ```
 */
export async function createGuardianNotifications(args: {
  req: PayloadRequest
  guardianIds: string[]
  content: NotificationContent
  studentId: string
  classId?: string | null
}) {
  const { req, guardianIds, content, studentId, classId } = args
  for (const recipient of guardianIds) {
    await req.payload.create({
      collection: 'notifications',
      data: {
        recipient,
        type: content.type,
        title: content.title,
        message: content.message,
        read: false,
        relatedStudent: studentId,
        relatedClass: classId || undefined,
        sourceId: content.sourceId,
      } as any,
      overrideAccess: true,
      depth: 0,
      req,
    })
  }
}

/**
 * @summary
 * Finds students linked to a guardian.
 *
 * @param args - Payload instance and guardian user ID.
 * @returns Student user documents.
 *
 * @example
 * ```ts
 * const students = await findStudentsForGuardian({ payload, guardianId: '2' })
 * ```
 */
export async function findStudentsForGuardian(args: { payload: PayloadRequest['payload']; guardianId: string }) {
  const { docs } = await args.payload.find({
    collection: 'users',
    where: { and: [{ role: { equals: 'student' } }, { guardians: { equals: args.guardianId } }] },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  return docs as Array<Record<string, any>>
}

/**
 * @summary
 * Checks whether a teacher teaches a class of any student linked to a guardian.
 *
 * @param args - Payload instance, guardian ID and teacher ID.
 * @returns True when at least one teaching assignment matches.
 *
 * @example
 * ```ts
 * const allowed = await guardianCanMessageTeacher({ payload, guardianId: '2', teacherId: '4' })
 * ```
 */
export async function guardianCanMessageTeacher(args: {
  payload: PayloadRequest['payload']
  guardianId: string
  teacherId: string
}): Promise<boolean> {
  const students = await findStudentsForGuardian(args)
  for (const s of students) {
    const enrollments = await args.payload.find({
      collection: 'enrollments',
      where: { and: [{ student: { equals: s.id } }, { status: { equals: 'enrolled' } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const classId = relId((enrollments.docs[0] as any)?.schoolClass) || relId(s.schoolClass)
    if (!classId) continue

    const assignments = await args.payload.find({
      collection: 'teaching-assignments',
      where: { and: [{ schoolClass: { equals: classId } }, { teacher: { equals: args.teacherId } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (assignments.docs[0]) return true
  }
  return false
}

/**
 * @summary
 * Persists a message in the messages collection.
 *
 * @param args - Payload instance, sender, recipient, subject and body.
 *
 * @example
 * ```ts
 * await createMessage({ payload, from: '2', to: '4', subject: 'Dúvida', body: '...' })
 * ```
 */
export async function createMessage(args: {
  payload: PayloadRequest['payload']
  from: string
  to: string
  subject: string
  body: string
}) {
  await args.payload.create({
    collection: 'messages',
    data: {
      from: args.from,
      to: args.to,
      subject: args.subject,
      body: args.body,
      read: false,
    } as any,
    overrideAccess: true,
    depth: 0,
  })
}
