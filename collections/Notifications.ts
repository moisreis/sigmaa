import type { CollectionConfig, Where } from 'payload'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  labels: { singular: 'Notificação', plural: 'Notificações' },
  admin: {
    hideAPIURL: true,
    defaultColumns: ['recipient', 'type', 'title', 'read', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      const where: Where = { recipient: { equals: u.id } }
      return where
    },
    create: isAdmin,
    update: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      const where: Where = { recipient: { equals: u.id } }
      return where
    },
    delete: isAdmin,
  },
  fields: [
    { name: 'recipient', label: 'Destinatário', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'type',
      label: 'Tipo',
      type: 'select',
      required: true,
      options: [
        { label: 'Falta registrada', value: 'absence' },
        { label: 'Alerta de risco confirmado', value: 'risk_confirmed' },
        { label: 'Comunicado', value: 'announcement' },
      ],
    },
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'message', label: 'Mensagem', type: 'textarea', required: true },
    { name: 'read', label: 'Lida', type: 'checkbox', defaultValue: false },
    { name: 'relatedStudent', label: 'Aluno relacionado', type: 'relationship', relationTo: 'users' },
    { name: 'relatedClass', label: 'Turma relacionada', type: 'relationship', relationTo: 'school-classes' },
    { name: 'sourceId', label: 'ID de origem', type: 'text', admin: { readOnly: true } },
  ],
}
