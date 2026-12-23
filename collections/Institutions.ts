import type { CollectionConfig } from 'payload'
import { isAdmin } from './Users'

export const Institutions: CollectionConfig = {
  slug: 'institutions',
  labels: { singular: 'Instituição', plural: 'Instituições' },
  access: { create: isAdmin, update: isAdmin, delete: isAdmin },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'acronym', 'cnpj'] },
  fields: [
    {
      type: 'collapsible',
      label: 'Identidade',
      fields: [
        {
          name: 'name',
          label: 'Nome',
          type: 'text',
          required: true,
          admin: { placeholder: 'Nome da instituição', description: 'Nome oficial da instituição.' },
        },
        {
          name: 'acronym',
          label: 'Sigla',
          type: 'text',
          required: true,
          admin: { placeholder: 'Ex.: IFSP', description: 'Sigla da instituição.' },
        },
        {
          name: 'logo',
          label: 'Logotipo',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Logotipo da instituição.' },
        },
        {
          name: 'cnpj',
          label: 'CNPJ',
          type: 'text',
          admin: {
            placeholder: '00.000.000/0000-00',
            description: 'Informe o CNPJ (14 dígitos).',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Endereço',
      fields: [
        {
          name: 'state',
          label: 'Estado',
          type: 'text',
          admin: { placeholder: 'UF', description: 'Sigla do estado (UF).' },
        },
        {
          name: 'city',
          label: 'Cidade',
          type: 'text',
          admin: { placeholder: 'Ex.: São Paulo' },
        },
        {
          name: 'street',
          label: 'Logradouro',
          type: 'text',
          admin: { placeholder: 'Nome da rua/avenida' },
        },
        {
          name: 'number',
          label: 'Número',
          type: 'text',
          admin: { placeholder: 'Ex.: 123' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Contato',
      fields: [
        {
          name: 'phone',
          label: 'Telefone',
          type: 'text',
          admin: { placeholder: '(00) 00000-0000', description: 'Telefone para contato.' },
        },
        {
          name: 'email',
          label: 'E-mail',
          type: 'email',
          admin: { placeholder: 'contato@instituicao.edu.br', description: 'E-mail de contato.' },
        },
      ],
    },
    {
      name: 'minAverage',
      label: 'Média mínima',
      type: 'number',
      defaultValue: 6,
      min: 0,
      max: 10,
      admin: { placeholder: 'Ex.: 6', description: 'Média mínima para aprovação (usada nos alertas).' },
    },
    {
      name: 'maxAbsence',
      label: 'Faltas máximas (%)',
      type: 'number',
      defaultValue: 25,
      min: 0,
      max: 100,
      admin: { placeholder: 'Ex.: 25', description: 'Percentual máximo de faltas permitido (usado nos alertas).' },
    },
  ],
}
