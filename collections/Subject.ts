import type { CollectionConfig } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { isAdmin } from './Users'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  labels: { singular: 'Disciplina', plural: 'Disciplinas' },
  admin: { hideAPIURL: true, useAsTitle: 'name', defaultColumns: ['name', 'registrationNumber'] },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'subjects', prefix: 'DSC' }),
    {
      name: 'name',
      label: 'Nome',
      type: 'text',
      required: true,
      unique: true,
      admin: { placeholder: 'Ex.: Matemática', description: 'Nome da disciplina.' },
    },
  ],
}
