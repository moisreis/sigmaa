import type { CollectionConfig } from 'payload'
import { isAdmin } from '@@/domains/shared/authorization/access-policy'

export const Institutions: CollectionConfig = {
  slug: 'institutions',
  labels: { singular: 'Instituição', plural: 'Instituições' },
  access: { read: ({ req: { user } }) => Boolean(user), create: isAdmin, update: isAdmin, delete: isAdmin },
  admin: { hideAPIURL: true, useAsTitle: 'name', defaultColumns: ['name', 'acronym', 'cnpj'] },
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
          admin: { description: 'Logotipo da instituição, usado em documentos e relatórios.' },
        },
        {
          name: 'cnpj',
          label: 'CNPJ',
          type: 'text',
          admin: {
            placeholder: '00.000.000/0000-00',
            description: 'Informe o CNPJ com 14 dígitos.',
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
          admin: { placeholder: 'UF', description: 'Sigla da Unidade Federativa.' },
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
          admin: { placeholder: 'Nome da rua ou avenida' },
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
      type: 'collapsible',
      label: 'Identidade visual de documentos',
      admin: { description: 'Configurações usadas em PDFs e documentos oficiais.' },
      fields: [
        {
          name: 'primaryColor',
          label: 'Cor principal',
          type: 'text',
          defaultValue: '#4B2E83',
          admin: { placeholder: '#4B2E83', description: 'Cor principal para cabeçalhos e destaques de documentos.' },
        },
        {
          name: 'secondaryColor',
          label: 'Cor secundária',
          type: 'text',
          defaultValue: '#C7D92D',
          admin: { placeholder: '#C7D92D', description: 'Cor secundária para detalhes de documentos.' },
        },
        {
          name: 'documentHeader',
          label: 'Texto do cabeçalho',
          type: 'textarea',
          admin: {
            placeholder: 'Ex.: Secretaria Acadêmica',
            description: 'Texto complementar opcional exibido no cabeçalho dos documentos.',
          },
        },
        {
          name: 'documentFooter',
          label: 'Texto do rodapé',
          type: 'textarea',
          admin: {
            placeholder: 'Ex.: Documento emitido pelo SIGMAA',
            description: 'Texto opcional exibido no rodapé dos documentos.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Regras acadêmicas',
      fields: [
        {
          name: 'averageCalculationRule',
          label: 'Regra de cálculo da média',
          type: 'select',
          required: true,
          defaultValue: 'weighted_by_assessment_weight',
          options: [
            {
              label: 'Média ponderada por peso da avaliação',
              value: 'weighted_by_assessment_weight',
            },
            {
              label: 'Média aritmética simples',
              value: 'simple_arithmetic',
            },
          ],
          admin: {
            description:
              'Define como a média do aluno é calculada nas avaliações do período e da disciplina.',
          },
        },
        {
          name: 'minAverage',
          label: 'Média mínima para aprovação',
          type: 'number',
          required: true,
          defaultValue: 6,
          min: 0,
          max: 10,
          admin: { placeholder: 'Ex.: 6', description: 'Média mínima para aprovação, usada em cálculos e alertas.' },
        },
        {
          name: 'maxAbsence',
          label: 'Percentual máximo de faltas',
          type: 'number',
          required: true,
          defaultValue: 25,
          min: 0,
          max: 100,
          admin: { placeholder: 'Ex.: 25', description: 'Percentual máximo de faltas permitido, usado em alertas.' },
        },
      ],
    },
  ],
}
