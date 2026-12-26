import type { CollectionConfig } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { isAdmin } from './Users'

const levels = [
  { label: 'Ensino Fundamental I', value: 'ef1' },
  { label: 'Ensino Fundamental II', value: 'ef2' },
  { label: 'Ensino Médio', value: 'em' },
]

const gradesByLevel: Record<string, string[]> = {
  ef1: ['ef_1', 'ef_2', 'ef_3', 'ef_4', 'ef_5'],
  ef2: ['ef_6', 'ef_7', 'ef_8', 'ef_9'],
  em: ['em_1', 'em_2', 'em_3'],
}

const gradeOptions = Object.values(gradesByLevel)
  .flat()
  .map((value) => {
    const [stage, number] = value.split('_')
    return { value, label: stage === 'em' ? `${number}ª série` : `${number}º ano` }
  })

export const SchoolClasses: CollectionConfig = {
  slug: 'school-classes',
  labels: { singular: 'Turma', plural: 'Turmas' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'educationLevel', 'gradeLevel', 'year'],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  indexes: [{ fields: ['name', 'educationLevel', 'gradeLevel', 'year'], unique: true }],
  fields: [
    registrationNumberField({ collection: 'school-classes', prefix: 'CLS' }),
    {
      name: 'name',
      label: 'Turma',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: A', description: 'Identificação da turma por letra ou nome.' },
    },
    {
      name: 'educationLevel',
      label: 'Etapa de ensino',
      type: 'select',
      required: true,
      options: levels,
      admin: { description: 'Etapa de ensino da turma.' },
    },
    {
      name: 'gradeLevel',
      label: 'Ano ou série',
      type: 'select',
      required: true,
      options: gradeOptions,
      admin: {
        condition: (data) => Boolean(data?.educationLevel),
        description: 'Ano ou série conforme a etapa de ensino.',
      },
      filterOptions: ({ options, siblingData }) => {
        const level = (siblingData as { educationLevel?: string })?.educationLevel ?? ''
        const allowed = gradesByLevel[level] ?? []
        return options.filter((option) =>
          allowed.includes(typeof option === 'string' ? option : option.value),
        )
      },
    },
    {
      name: 'year',
      label: 'Ano letivo',
      type: 'number',
      required: true,
      admin: { placeholder: 'Ex.: 2026', description: 'Ano letivo da turma.' },
    },
  ],
}
