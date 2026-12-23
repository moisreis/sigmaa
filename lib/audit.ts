import type { PayloadRequest } from 'payload'
import { relId } from './access'

type AuditCollection = 'grades' | 'attendance'

type AuditAction = 'create' | 'update' | 'delete'

export async function logAuditChange(args: {
  req: PayloadRequest
  collection: AuditCollection
  action: AuditAction
  documentId: unknown
  previousValues?: unknown
  newValues?: unknown
  context?: unknown
}) {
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

export function pickFields<T extends Record<string, unknown>>(obj: T | null | undefined, keys: string[]) {
  const out: Record<string, unknown> = {}
  if (!obj) return out
  for (const key of keys) out[key] = obj[key]
  return out
}
