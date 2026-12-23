import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin, relId } from '../lib/access'

const canPublish: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  return u.role === 'administrator' || u.role === 'teacher'
}

const readAnnouncements: Access = async ({ req }) => {
  const u = getUser(req.user)
  if (!u) return false
  if (u.role === 'administrator' || u.role === 'teacher') return true

  if (u.role === 'student') {
    // resolve current class (active enrollment fallback to user.schoolClass)
    const enrollments = await req.payload.find({
      collection: 'enrollments',
      where: { and: [{ student: { equals: u.id } }, { status: { equals: 'enrolled' } }] },
      limit: 1,
      sort: '-createdAt',
      depth: 0,
      overrideAccess: true,
      req,
    })
    const enrolledClass = relId((enrollments.docs[0] as any)?.schoolClass)
    const fallback = relId((req.user as any)?.schoolClass)
    const classId = enrolledClass || fallback
    if (!classId) return false
    const where: Where = { class: { equals: classId } }
    return where
  }

  if (u.role === 'guardian') {
    const students = await req.payload.find({
      collection: 'users',
      where: { and: [{ role: { equals: 'student' } }, { guardians: { equals: u.id } }] },
      limit: 100,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const classIds = new Set<string>()
    for (const s of students.docs as any[]) {
      const enrollments = await req.payload.find({
        collection: 'enrollments',
        where: { and: [{ student: { equals: s.id } }, { status: { equals: 'enrolled' } }] },
        limit: 1,
        sort: '-createdAt',
        depth: 0,
        overrideAccess: true,
        req,
      })
      const classId = relId((enrollments.docs[0] as any)?.schoolClass) || relId(s.schoolClass)
      if (classId) classIds.add(classId)
    }
    if (classIds.size === 0) return false
    const where: Where = { class: { in: [...classIds] } }
    return where
  }

  return false
}

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  labels: { singular: 'Comunicado', plural: 'Comunicados' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'class', 'publishedAt', 'author'],
    description: 'Comunicados publicados para turmas.',
  },
  access: {
    read: readAnnouncements,
    create: canPublish,
    update: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      if (u.role === 'teacher') {
        const where: Where = { author: { equals: u.id } }
        return where
      }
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
      admin: { description: 'Data/hora de publicação.' },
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
          if (!assignments.docs[0]) throw new APIError('Você só pode publicar comunicados para turmas em que leciona.', 403)
        }
        return data
      },
    ],
  },
}
