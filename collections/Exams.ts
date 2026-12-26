import type { Access, CollectionConfig } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { isAdmin } from './Users'

const isStaff: Access = ({ req: { user } }) =>
  user?.role === 'administrator' || user?.role === 'teacher'

export const Exams: CollectionConfig = {
  slug: 'exams',
  labels: { singular: 'Prova', plural: 'Provas' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'assessment', 'registrationNumber'],
    components: {
      edit: {
        beforeDocumentControls: ['/src/components/admin/ExamActions#default'],
      },
    },
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: ({ req: { user } }) => {
      if (user?.role === 'administrator') return true
      if (user?.role === 'teacher') return { createdBy: { equals: user.id } }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'exams', prefix: 'EXM' }),
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Prova mensal de Matemática', description: 'Nome da prova.' },
    },
    {
      name: 'assessment',
      label: 'Avaliação',
      type: 'relationship',
      relationTo: 'assessments',
      unique: true,
      admin: { description: 'Avaliação vinculada a esta prova (opcional).' },
    },
    {
      name: 'instructions',
      label: 'Instruções',
      type: 'textarea',
      admin: { placeholder: 'Orientações para os alunos...', description: 'Instruções exibidas na prova.' },
    },
    {
      name: 'questions',
      label: 'Questões',
      type: 'array',
      minRows: 1,
      admin: { description: 'Questões que compõem a prova.' },
      fields: [
        {
          name: 'question',
          label: 'Questão',
          type: 'relationship',
          relationTo: 'questions',
          required: true,
          admin: { description: 'Selecione uma questão do banco.' },
        },
        {
          name: 'points',
          label: 'Valor',
          type: 'number',
          required: true,
          defaultValue: 1,
          min: 0,
          admin: { placeholder: 'Ex.: 1', description: 'Pontuação desta questão na prova.' },
        },
      ],
    },
    {
      name: 'createdBy',
      label: 'Criado por',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, description: 'Usuário que criou a prova.' },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user) data.createdBy = req.user.id
        return data
      },
    ],
  },
}
