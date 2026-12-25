'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { getCurrentUser } from '@@/domains/identity/application/auth-actions'
import { relId } from '@@/lib/access'

export type MessageState = {
  ok?: boolean
  error?: string
  values?: { to?: string; subject?: string; body?: string }
}

export async function sendGuardianMessageAction(_prev: MessageState, formData: FormData): Promise<MessageState> {
  const user = await getCurrentUser()
  if (!user || user.role !== 'guardian') return { ok: false, error: 'Sessão inválida.' }

  const to = String(formData.get('to') || '').trim()
  const subject = String(formData.get('subject') || '').trim()
  const body = String(formData.get('body') || '').trim()
  const values = { to, subject, body }
  if (!to || !subject || !body) return { ok: false, error: 'Preencha professor, assunto e mensagem.', values }

  const payload = await getPayload({ config: configPromise })

  // validate recipient is teacher linked through student's class
  const toUser = await payload.findByID({ collection: 'users', id: to, depth: 0, overrideAccess: true }).catch(() => null) as any
  if (!toUser || toUser.role !== 'teacher') return { ok: false, error: 'Professor inválido.', values }

  const students = await payload.find({
    collection: 'users',
    where: { and: [{ role: { equals: 'student' } }, { guardians: { equals: String(user.id) } }] },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  let allowed = false
  for (const s of students.docs as any[]) {
    const enrollments = await payload.find({ collection: 'enrollments', where: { and: [{ student: { equals: s.id } }, { status: { equals: 'enrolled' } }] }, limit: 1, depth: 0, overrideAccess: true })
    const classId = relId((enrollments.docs[0] as any)?.schoolClass) || relId(s.schoolClass)
    if (!classId) continue
    const assignments = await payload.find({ collection: 'teaching-assignments', where: { and: [{ schoolClass: { equals: classId } }, { teacher: { equals: to } }] }, limit: 1, depth: 0, overrideAccess: true })
    if (assignments.docs[0]) { allowed = true; break }
  }
  if (!allowed) return { ok: false, error: 'Você só pode enviar mensagens para professores das turmas dos alunos vinculados.', values }

  await payload.create({
    collection: 'messages',
    data: { from: String(user.id), to, subject, body, read: false } as any,
    overrideAccess: true,
    depth: 0,
  })

  return { ok: true }
}
