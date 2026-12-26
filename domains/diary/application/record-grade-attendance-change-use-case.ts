import type { PayloadRequest } from 'payload'
import {
  recordAuditChange,
  type AuditAction,
  type AuditCollection,
} from '@@/domains/shared/audit/record-change-use-case'
import { pickFields } from '@@/domains/shared/kernel/pick-fields-kernel'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'

export type DiaryChangeArgs = {
  req: PayloadRequest
  action: AuditAction
  doc: Record<string, unknown>
  previousDoc?: Record<string, unknown> | null
}

type DiaryChangeConfig = {
  collection: AuditCollection
  fields: string[]
  contextOf: (doc: Record<string, unknown>) => Record<string, unknown>
}

async function recordDiaryChange(args: DiaryChangeArgs, config: DiaryChangeConfig) {
  const { req, action, doc, previousDoc } = args
  const snapshot = (value: Record<string, unknown> | null | undefined) =>
    value ? pickFields(value, config.fields) : null

  await recordAuditChange({
    req,
    collection: config.collection,
    action,
    documentId: doc.id,
    previousValues:
      action === 'create' ? null : snapshot(action === 'delete' ? doc : previousDoc),
    newValues: action === 'delete' ? null : snapshot(doc),
    context: config.contextOf(doc),
  })
}

/**
 * @summary
 * Records an audit entry for a grade creation, update or deletion.
 *
 * @param args - Request, action and before/after grade documents.
 *
 * @example
 * ```ts
 * await recordGradeChange({ req, action: 'update', doc, previousDoc })
 * ```
 */
export async function recordGradeChange(args: DiaryChangeArgs) {
  return recordDiaryChange(args, {
    collection: 'grades',
    fields: ['student', 'assessment', 'score'],
    contextOf: (doc) => ({ student: relId(doc.student), assessment: relId(doc.assessment) }),
  })
}

/**
 * @summary
 * Records an audit entry for an attendance creation, update or deletion.
 *
 * @param args - Request, action and before/after attendance documents.
 *
 * @example
 * ```ts
 * await recordAttendanceChange({ req, action: 'create', doc })
 * ```
 */
export async function recordAttendanceChange(args: DiaryChangeArgs) {
  return recordDiaryChange(args, {
    collection: 'attendance',
    fields: ['student', 'teachingAssignment', 'date', 'present'],
    contextOf: (doc) => ({
      student: relId(doc.student),
      teachingAssignment: relId(doc.teachingAssignment),
    }),
  })
}
