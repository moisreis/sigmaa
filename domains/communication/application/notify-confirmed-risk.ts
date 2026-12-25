import 'server-only'
import type { PayloadRequest } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id'
import { buildConfirmedRiskNotification } from '../domain/notification-content'
import {
  createGuardianNotifications,
  findNotificationContext,
  guardianIdsForStudent,
} from '../infrastructure/notification-repository'

/**
 * @summary
 * Notifies guardians when a risk alert is confirmed.
 *
 * @param args - Payload request and risk alert document.
 *
 * @example
 * ```ts
 * await notifyGuardiansOfConfirmedRisk({ req, doc, previousDoc, operation: 'update' })
 * ```
 */
export async function notifyGuardiansOfConfirmedRisk(args: {
  req: PayloadRequest
  doc: Record<string, any>
  previousDoc?: Record<string, any> | null
  operation: string
}) {
  const { req, doc, previousDoc, operation } = args
  if (operation !== 'update' || previousDoc?.status === doc.status || doc.status !== 'confirmed') return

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
    content: buildConfirmedRiskNotification({
      studentName: student?.name || 'aluno',
      subject,
      className,
      criterion: String(doc.criterion || ''),
      observed: Number(doc.observed || 0),
      alertId: String(doc.id),
    }),
    studentId,
    classId: relId(assignment?.schoolClass),
  })
}
