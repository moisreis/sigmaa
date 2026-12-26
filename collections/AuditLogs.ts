import type { CollectionConfig } from 'payload'
import { isAdmin } from '@@/domains/shared/authorization/access-policy'

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { singular: 'Registro de auditoria', plural: 'Registros de auditoria' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'documentId',
    defaultColumns: ['collection', 'action', 'documentId', 'changedBy', 'changedAt'],
    description: 'Histórico de alterações em registros acadêmicos de notas e frequência.',
  },
  access: {
    read: ({ req: { user } }) => {
      const role = (user as { role?: string } | null)?.role
      return role === 'administrator' || role === 'teacher'
    },
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'collection',
      label: 'Coleção',
      type: 'select',
      required: true,
      options: [
        { label: 'Notas', value: 'grades' },
        { label: 'Frequência', value: 'attendance' },
      ],
      admin: { description: 'Coleção onde a alteração ocorreu.' },
    },
    {
      name: 'action',
      label: 'Ação',
      type: 'select',
      required: true,
      options: [
        { label: 'Criação', value: 'create' },
        { label: 'Atualização', value: 'update' },
        { label: 'Exclusão', value: 'delete' },
      ],
    },
    {
      name: 'documentId',
      label: 'ID do registro',
      type: 'text',
      required: true,
      admin: { description: 'ID do registro alterado.' },
    },
    {
      name: 'changedBy',
      label: 'Alterado por',
      type: 'relationship',
      relationTo: 'users',
      admin: { description: 'Usuário responsável pela alteração.' },
    },
    {
      name: 'changedAt',
      label: 'Data da alteração',
      type: 'date',
      required: true,
      admin: { description: 'Data e hora da alteração.' },
    },
    {
      name: 'previousValues',
      label: 'Valores anteriores',
      type: 'json',
      admin: { description: 'Valores antes da alteração.' },
    },
    {
      name: 'newValues',
      label: 'Novos valores',
      type: 'json',
      admin: { description: 'Valores após a alteração.' },
    },
    {
      name: 'context',
      label: 'Contexto',
      type: 'json',
      admin: { description: 'Dados adicionais para identificação do registro.' },
    },
  ],
}
