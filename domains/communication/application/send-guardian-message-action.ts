'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { getCurrentUser } from '@@/domains/identity/application/auth-action'
import { validateMessageInput } from '../domain/notification-content-domain'
import {
  createMessage,
  findStudentsForGuardian,
  guardianCanMessageTeacher,
} from '../infrastructure/notification-repository'

export type MessageState = {
  ok?: boolean
  error?: string
  values?: { to?: string; subject?: string; body?: string }
}

/**
 * @summary
 * Server action that sends a guardian message to a teacher of their students' classes.
 *
 * @param _prev - Previous form state.
 * @param formData - Submitted form fields (`to`, `subject`, `body`).
 * @returns Updated form state.
 *
 * @example
 * ```ts
 * const [state, action] = useActionState(sendGuardianMessageAction, {})
 * ```
 */
export async function sendGuardianMessageAction(
  _prev: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const user = await getCurrentUser()
  if (!user || user.role !== 'guardian') return { ok: false, error: 'Sessão inválida.' }

  const to = String(formData.get('to') || '').trim()
  const subject = String(formData.get('subject') || '').trim()
  const body = String(formData.get('body') || '').trim()
  const values = { to, subject, body }
  const validationError = validateMessageInput(values)
  if (validationError) return { ok: false, error: validationError, values }

  const payload = await getPayload({ config: configPromise })
  const toUser = await payload
    .findByID({ collection: 'users', id: to, depth: 0, overrideAccess: true })
    .catch(() => null) as any
  if (!toUser || toUser.role !== 'teacher') {
    return { ok: false, error: 'Professor inválido.', values }
  }

  const students = await findStudentsForGuardian({ payload, guardianId: String(user.id) })
  if (!students.length) return { ok: false, error: 'Responsável sem aluno vinculado.', values }

  const allowed = await guardianCanMessageTeacher({
    payload,
    guardianId: String(user.id),
    teacherId: to,
  })
  if (!allowed) {
    return {
      ok: false,
      error: 'Você só pode enviar mensagens para professores das turmas dos alunos vinculados.',
      values,
    }
  }

  await createMessage({ payload, from: String(user.id), to, subject, body })
  return { ok: true }
}
