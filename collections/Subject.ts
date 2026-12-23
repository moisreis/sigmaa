import type { CollectionConfig } from 'payload'
import { registrationNumberField } from '../lib/generateRegistrationNumbers'
import { isAdmin } from './Users'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  labels: { singular: 'Disciplina', plural: 'Disciplinas' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'registrationNumber'] },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    registrationNumberField('subjects'),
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
