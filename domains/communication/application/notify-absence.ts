import 'server-only'
import type { PayloadRequest } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id'
import { buildAbsenceNotification } from '../domain/notification-content'
import {
  createGuardianNotifications,
  findNotificationContext,
  guardianIdsForStudent,
} from '../infrastructure/notification-repository'

/**
 * @summary
 * Notifies guardians when a student absence is recorded.
 *
 * @param args - Payload request and attendance document.
 *
 * @example
 * ```ts
 * await notifyGuardiansOfAbsence({ req, doc, operation: 'create', previousDoc })
 * ```
 */
export async function notifyGuardiansOfAbsence(args: {
  req: PayloadRequest
  doc: Record<string, any>
  operation: string
  previousDoc?: Record<string, any> | null
}) {
  const { req, doc, operation, previousDoc } = args
  if (doc.present !== false || !(operation === 'create' || previousDoc?.present !== false)) return

  const studentId = relId(doc.student)
  const assignmentId = relId(doc.teachingAssignment)
  if (!studentId || !assignmentId) return

  const { student, assignment } = await findNotificationContext({ req, studentId, assignmentId })
  const guardianIds = guardianIdsForStudent(student)
  if (!guardianIds.length) return

  const subject =
    assignment?.subject && typeof assignment.subject === 'object'
      ? assignment.subject.name
      : 'disciplina'
  const className =
    assignment?.schoolClass && typeof assignment.schoolClass === 'object'
      ? assignment.schoolClass.name
      : 'turma'

  await createGuardianNotifications({
    req,
    guardianIds,
    content: buildAbsenceNotification({
      studentName: student?.name || 'aluno',
      subject,
      className,
      dateLabel: new Date(String(doc.date)).toLocaleDateString('pt-BR'),
      attendanceId: String(doc.id),
    }),
    studentId,
    classId: relId(assignment?.schoolClass),
  })
}
