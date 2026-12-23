import { APIError, type CollectionConfig } from 'payload'
import { registrationNumberField } from '../lib/generateRegistrationNumbers'
import { isAdmin } from './Users'

export const Assessments: CollectionConfig = {
  slug: 'assessments',
  labels: { singular: 'Avaliação', plural: 'Avaliações' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'teachingAssignment', 'appliedOn'] },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => user?.role === 'administrator' || user?.role === 'teacher',
    update: ({ req: { user } }) => {
      if (user?.role === 'administrator') return true
      if (user?.role === 'teacher') return { 'teachingAssignment.teacher': { equals: user.id } }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    registrationNumberField('assessments'),
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição (turma, disciplina e professor) da avaliação.' },
    },
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Prova 1 - 1º bimestre', description: 'Nome da avaliação.' },
    },
    {
      name: 'weight',
      label: 'Peso',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 0,
      admin: { placeholder: 'Ex.: 1', description: 'Peso da avaliação no cálculo da média.' },
    },
    {
      name: 'maxScore',
      label: 'Nota máxima',
      type: 'number',
      required: true,
      defaultValue: 10,
      min: 0,
      admin: { placeholder: 'Ex.: 10', description: 'Nota máxima possível nesta avaliação.' },
    },
    {
      name: 'appliedOn',
      label: 'Data de aplicação',
      type: 'date',
      admin: { description: 'Data em que a avaliação foi ou será aplicada.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        if (req.user?.role === 'teacher') {
          const { teachingAssignment } = { ...originalDoc, ...data }
          const assignment = await req.payload.findByID({
            collection: 'teaching-assignments',
            id: teachingAssignment,
            depth: 0,
            req,
          })
          if (assignment.teacher !== req.user.id) throw new APIError('Essa turma não é sua.', 403)
        }
        return data
      },
    ],
  },
}
