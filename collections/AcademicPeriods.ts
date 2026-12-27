import type { CollectionConfig } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { isAdmin } from '@@/domains/shared/authorization/access-policy'

export const AcademicPeriods: CollectionConfig = {
  slug: 'academic-periods',
  labels: { singular: 'Período letivo', plural: 'Períodos letivos' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'registrationNumber',
    defaultColumns: ['registrationNumber', 'year', 'startDate', 'endDate', 'status'],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'academic-periods', prefix: 'PRD' }),
    {
      name: 'year',
      label: 'Ano letivo',
      type: 'number',
      required: true,
      admin: { placeholder: 'Ex.: 2026', description: 'Ano letivo ao qual o período pertence.' },
    },
    {
      name: 'startDate',
      label: 'Data de início',
      type: 'date',
      required: true,
      admin: { description: 'Data de início do período letivo.' },
    },
    {
      name: 'endDate',
      label: 'Data de término',
      type: 'date',
      required: true,
      admin: { description: 'Data de término do período letivo.' },
    },
    {
      name: 'status',
      label: 'Situação',
      type: 'select',
      required: true,
      defaultValue: 'open',
      options: [
        { label: 'Aberto', value: 'open' },
        { label: 'Encerrado', value: 'closed' },
      ],
      admin: { description: 'Períodos encerrados bloqueiam novos lançamentos.' },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.startDate && data?.endDate && String(data.endDate) < String(data.startDate)) {
          throw new Error('A data de término deve ser igual ou posterior à data de início.')
        }
        return data
      },
    ],
  },
}
