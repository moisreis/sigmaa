import type { CollectionConfig } from 'payload'
import { buildTeachingAssignmentCode } from '@@/domains/governance/domain/teaching-assignment-code-domain'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { isAdmin } from './Users'

export const TeachingAssignments: CollectionConfig = {
  slug: 'teaching-assignments',
  labels: { singular: 'Atribuição', plural: 'Atribuições' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'teacher', 'registrationNumber'],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  indexes: [{ fields: ['schoolClass', 'subject'], unique: true }],
  fields: [
    registrationNumberField({ collection: 'teaching-assignments', prefix: 'ASG' }),
    { name: 'title', type: 'text', admin: { hidden: true } },
    {
      name: 'schoolClass',
      label: 'Turma',
      type: 'relationship',
      relationTo: 'school-classes',
      required: true,
      admin: { description: 'Turma vinculada a esta atribuição.' },
    },
    {
      name: 'subject',
      label: 'Disciplina',
      type: 'relationship',
      relationTo: 'subjects',
      required: true,
      admin: { description: 'Disciplina ministrada na turma.' },
    },
    {
      name: 'teacher',
      label: 'Professor',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: { role: { equals: 'teacher' } },
      admin: { description: 'Professor responsável por esta atribuição.' },
    },
    {
      name: 'workload',
      label: 'Carga horária em horas',
      type: 'number',
      required: true,
      defaultValue: 80,
      min: 1,
      admin: { placeholder: 'Ex.: 80', description: 'Carga horária total em horas.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const { schoolClass, subject } = { ...originalDoc, ...data }
        const [turma, disciplina] = await Promise.all([
          req.payload.findByID({ collection: 'school-classes', id: schoolClass, depth: 0, req }),
          req.payload.findByID({ collection: 'subjects', id: subject, depth: 0, req }),
        ])
        return { ...data, title: buildTeachingAssignmentCode(disciplina.name, turma.name) }
      },
    ],
  },
}
