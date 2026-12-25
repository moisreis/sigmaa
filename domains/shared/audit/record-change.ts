import 'server-only'
import type { PayloadRequest } from 'payload'
import { relId } from '../kernel/relation-id'

export type AuditCollection = 'grades' | 'attendance'
export type AuditAction = 'create' | 'update' | 'delete'

export type AuditRecordArgs = {
  req: PayloadRequest
  collection: AuditCollection
  action: AuditAction
  documentId: unknown
  previousValues?: unknown
  newValues?: unknown
  context?: unknown
}

/**
 * @summary
 * Persists an audit entry for a diary change without blocking the operation.
 *
 * @param args - Change metadata, before/after snapshots and Payload request.
 *
 * @example
 * ```ts
 * await recordAuditChange({ req, collection: 'grades', action: 'update', documentId: doc.id })
 * ```
 */
export async function recordAuditChange(args: AuditRecordArgs): Promise<void> {
  const { req } = args
  const documentId = relId(args.documentId)
  if (!documentId) return

  try {
    await req.payload.create({
      collection: 'audit-logs',
      data: {
        collection: args.collection,
        action: args.action,
        documentId,
        changedBy: relId(req.user) ?? undefined,
        changedAt: new Date().toISOString(),
        previousValues: (args.previousValues as any) ?? null,
        newValues: (args.newValues as any) ?? null,
        context: (args.context as any) ?? null,
      },
      req,
      overrideAccess: true,
      depth: 0,
    })
  } catch (error) {
    // Não bloqueia o lançamento caso a auditoria falhe; apenas registra no log do servidor.
    console.error('[audit] Falha ao registrar auditoria', {
      collection: args.collection,
      action: args.action,
      documentId,
      error,
    })
  }
}
