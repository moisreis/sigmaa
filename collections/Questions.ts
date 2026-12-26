import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import { APIError, type Access, type CollectionConfig } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { isAdmin } from './Users'

const getRole = (user: unknown): string | undefined =>
  (user as { role?: string } | null | undefined)?.role

const isStaff: Access = ({ req: { user } }) =>
  ['administrator', 'teacher'].includes(getRole(user) ?? '')

export const Questions: CollectionConfig = {
  slug: 'questions',
  labels: { singular: 'Questão', plural: 'Questões' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'subject', 'type', 'difficulty', 'registrationNumber'],
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: ({ req: { user } }) => {
      if (getRole(user) === 'administrator') return true
      if (user && getRole(user) === 'teacher') return { author: { equals: user.id } }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'questions', prefix: 'QST' }),
    { name: 'title', type: 'text', admin: { hidden: true } },
    {
      name: 'subject',
      label: 'Disciplina',
      type: 'relationship',
      relationTo: 'subjects',
      required: true,
      admin: { description: 'Disciplina à qual a questão pertence.' },
    },
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, description: 'Usuário que criou a questão.' },
    },
    {
      name: 'type',
      label: 'Tipo',
      type: 'select',
      required: true,
      defaultValue: 'objective',
      options: [
        { label: 'Objetiva', value: 'objective' },
        { label: 'Discursiva', value: 'essay' },
      ],
      admin: { description: 'Tipo da questão.' },
    },
    {
      name: 'topic',
      label: 'Assunto',
      type: 'text',
      admin: { placeholder: 'Ex.: Frações', description: 'Assunto ou tema opcional da questão.' },
    },
    {
      name: 'difficulty',
      label: 'Dificuldade',
      type: 'select',
      options: [
        { label: 'Fácil', value: 'easy' },
        { label: 'Média', value: 'medium' },
        { label: 'Difícil', value: 'hard' },
      ],
      admin: { description: 'Nível de dificuldade da questão.' },
    },
    {
      name: 'statement',
      label: 'Enunciado',
      type: 'richText',
      required: true,
      admin: { description: 'Texto do enunciado da questão.' },
    },
    {
      name: 'options',
      label: 'Alternativas',
      type: 'array',
      admin: {
        condition: (data) => data?.type === 'objective',
        description: 'Alternativas da questão objetiva. Marque a correta no gabarito.',
      },
      fields: [
        {
          name: 'text',
          label: 'Texto',
          type: 'richText',
          required: true,
          admin: { description: 'Texto da alternativa.' },
        },
        {
          name: 'isCorrect',
          label: 'Alternativa correta do gabarito',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Marque se esta for a alternativa correta.' },
        },
      ],
    },
    {
      name: 'answerLines',
      label: 'Linhas para resposta',
      type: 'number',
      defaultValue: 5,
      min: 1,
      max: 30,
      admin: {
        condition: (data) => data?.type === 'essay',
        placeholder: 'Ex.: 5',
        description: 'Quantidade de linhas reservadas para a resposta discursiva.',
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, req }) => {
        if (operation === 'create' && req.user) data.author = req.user.id

        const question = { ...originalDoc, ...data }
        const title = question.statement
          ? convertLexicalToPlaintext({ data: question.statement }).slice(0, 80)
          : ''
        if (question.type === 'essay') return { ...data, title, options: [] }

        const options: { isCorrect?: boolean | null }[] = question.options ?? []
        if (options.length < 2) {
          throw new APIError('Adicione pelo menos duas alternativas.', 400)
        }
        if (options.filter((option) => option.isCorrect).length > 1) {
          throw new APIError('Marque no máximo uma alternativa correta.', 400)
        }
        return { ...data, title }
      },
    ],
  },
}
