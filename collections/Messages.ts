import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'

const readAccess: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  if (u.role === 'administrator') return true
  const where: Where = {
    or: [{ from: { equals: u.id } }, { to: { equals: u.id } }],
  }
  return where
}

export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Mensagem', plural: 'Mensagens' },
  admin: {
    hideAPIURL: true,
    defaultColumns: ['from', 'to', 'student', 'createdAt', 'read'],
  },
  access: {
    read: readAccess,
    create: ({ req: { user } }) => {
      const role = getUser(user)?.role
      return role === 'guardian' || role === 'teacher' || role === 'administrator'
    },
    update: readAccess, // allow marking as read by participants via API constraints in hook
    delete: isAdmin,
  },
  fields: [
    { name: 'from', label: 'De', type: 'relationship', relationTo: 'users', required: true, admin: { readOnly: true } },
    { name: 'to', label: 'Para', type: 'relationship', relationTo: 'users', required: true },
    { name: 'student', label: 'Aluno de referência', type: 'relationship', relationTo: 'users', filterOptions: { role: { equals: 'student' } } },
    { name: 'subject', label: 'Assunto', type: 'text', required: true },
    { name: 'body', label: 'Mensagem', type: 'textarea', required: true },
    { name: 'read', label: 'Lida', type: 'checkbox', defaultValue: false },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req, operation }) => {
        const u = getUser(req.user)
        if (!u) throw new APIError('Não autorizado.', 401)

        if (operation === 'create') {
          data.from = u.id
          const toId = relId((data as any).to)
          if (!toId) throw new APIError('Destinatário inválido.', 400)
          const toUser = await req.payload.findByID({ collection: 'users', id: toId, depth: 0, overrideAccess: true, req }) as any

          if (u.role === 'guardian') {
            if (toUser.role !== 'teacher') throw new APIError('Responsáveis só podem enviar mensagens para professores.', 403)
            // ensure guardian is linked to at least one student
            const linked = await req.payload.find({ collection: 'users', where: { and: [{ role: { equals: 'student' } }, { guardians: { equals: u.id } }] }, limit: 1, depth: 0, overrideAccess: true, req })
            if (!linked.docs[0]) throw new APIError('Responsável sem aluno vinculado.', 403)
          }
          if (u.role === 'teacher') {
            if (toUser.role !== 'guardian') throw new APIError('Professores só podem enviar mensagens para responsáveis por este canal.', 403)
          }
          if (u.role === 'student') throw new APIError('Alunos não usam este canal.', 403)
          return data
        }

        // update: only recipient can mark read; prevent changing content
        const from = relId((originalDoc as any)?.from)
        const to = relId((originalDoc as any)?.to)
        const isParticipant = String(u.id) === from || String(u.id) === to || u.role === 'administrator'
        if (!isParticipant) throw new APIError('Não autorizado.', 403)
        if (u.role !== 'administrator' && String(u.id) !== to) {
          throw new APIError('Apenas o destinatário pode marcar como lida.', 403)
        }
        return {
          ...originalDoc,
          read: Boolean((data as any).read),
        }
      },
    ],
  },
}
