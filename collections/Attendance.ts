import { APIError, type Access, type CollectionConfig } from 'payload'
import { isAdmin } from './Users'
import { evaluateRisk } from '@@/lib/evaluateRisk'

const read: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'administrator') return true
  if (user.role === 'teacher') return { 'teachingAssignment.teacher': { equals: user.id } }
  if (user.role === 'guardian') return { 'student.guardians': { equals: user.id } }
  return { student: { equals: user.id } }
}

const update: Access = ({ req: { user } }) => {
  if (user?.role === 'administrator') return true
  if (user?.role === 'teacher') return { 'teachingAssignment.teacher': { equals: user.id } }
  return false
}

export const Attendance: CollectionConfig = {
  slug: 'attendance',
  labels: { singular: 'Frequência', plural: 'Frequências' },
  admin: { defaultColumns: ['student', 'teachingAssignment', 'date', 'present'] },
  access: {
    read,
    create: ({ req: { user } }) => user?.role === 'administrator' || user?.role === 'teacher',
    update,
    delete: isAdmin,
  },
  indexes: [{ fields: ['student', 'teachingAssignment', 'date'], unique: true }],
  fields: [
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição (turma, disciplina e professor) da aula.' },
    },
    {
      name: 'student',
      label: 'Aluno',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: { role: { equals: 'student' } },
      admin: { description: 'Aluno ao qual o registro de frequência se refere.' },
    },
    {
      name: 'date',
      label: 'Data da aula',
      type: 'date',
      required: true,
      admin: { description: 'Data da aula registrada.' },
    },
    {
      name: 'present',
      label: 'Presente',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Marque se o aluno esteve presente na aula.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const record = { ...originalDoc, ...data }
        const [assignment, student] = await Promise.all([
          req.payload.findByID({
            collection: 'teaching-assignments',
            id: record.teachingAssignment,
            depth: 0,
            req,
          }),
          req.payload.findByID({ collection: 'users', id: record.student, depth: 0, req }),
        ])

        if (req.user?.role === 'teacher' && assignment.teacher !== req.user.id) {
          throw new APIError('Essa turma não é sua.', 403)
        }
        if (student.schoolClass !== assignment.schoolClass) {
          throw new APIError('O aluno não pertence a essa turma.', 400)
        }

        // Same day, same value, whatever time was sent
        return { ...data, date: `${record.date.slice(0, 10)}T12:00:00.000Z` }
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        await evaluateRisk(req, doc.student, doc.teachingAssignment)
      },
    ],
  },
}
