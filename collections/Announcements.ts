import { APIError, type Access, type CollectionConfig } from 'payload'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { getAnnouncementReadScope } from '@@/domains/communication/infrastructure/announcement-scope-repository'

const canPublish: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  return u.role === 'administrator' || u.role === 'teacher'
}

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  labels: { singular: 'Comunicado', plural: 'Comunicados' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'class', 'publishedAt', 'author'],
    description: 'Comunicados publicados para turmas.',
  },
  access: {
    read: async ({ req }) => getAnnouncementReadScope(req),
    create: canPublish,
    update: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      if (u.role === 'teacher') return { author: { equals: u.id } }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Reunião de pais' },
    },
    {
      name: 'message',
      label: 'Mensagem',
      type: 'textarea',
      required: true,
      admin: { placeholder: 'Escreva o comunicado...' },
    },
    {
      name: 'class',
      label: 'Turma',
      type: 'relationship',
      relationTo: 'school-classes',
      required: true,
      admin: { description: 'Turma que receberá o comunicado.' },
    },
    {
      name: 'publishedAt',
      label: 'Publicado em',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
      admin: { description: 'Data e hora de publicação.' },
    },
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req, operation }) => {
        const u = getUser(req.user)
        if (operation === 'create' && u) data.author = u.id

        // teacher can only publish for classes they teach
        if (u?.role === 'teacher') {
          const classId = relId((data as any).class ?? (originalDoc as any)?.class)
          if (!classId) throw new APIError('Turma inválida.', 400)
          const assignments = await req.payload.find({
            collection: 'teaching-assignments',
            where: { and: [{ schoolClass: { equals: classId } }, { teacher: { equals: u.id } }] },
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          if (!assignments.docs[0]) {
            throw new APIError('Você só pode publicar comunicados para turmas em que leciona.', 403)
          }
        }
        return data
      },
    ],
  },
}
