import { APIError, type Access, type CollectionConfig } from 'payload'
import { isAdmin } from './Users'

const read: Access = ({ req: { user } }) => {
  const role = (user as { role?: string } | null)?.role
  if (!user) return false
  if (role === 'administrator') return true
  if (role === 'teacher') return { 'teachingAssignment.teacher': { equals: user.id } }
  // Students and guardians only see confirmed alerts
  const owner = role === 'guardian' ? 'student.guardians' : 'student'
  return { and: [{ [owner]: { equals: user.id } }, { status: { equals: 'confirmed' } }] }
}

export const RiskAlerts: CollectionConfig = {
  slug: 'risk-alerts',
  labels: { singular: 'Alerta de risco', plural: 'Alertas de risco' },
  admin: { defaultColumns: ['student', 'teachingAssignment', 'criterion', 'status'] },
  access: { read, create: isAdmin, update: isAdmin, delete: isAdmin },
  indexes: [{ fields: ['student', 'teachingAssignment', 'criterion'], unique: true }],
  fields: [
    {
      name: 'student',
      label: 'Aluno',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: { description: 'Aluno relacionado ao alerta.' },
    },
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição (turma/disciplina) em que o risco foi identificado.' },
    },
    {
      name: 'criterion',
      label: 'Critério',
      type: 'select',
      required: true,
      options: [
        { label: 'Média', value: 'average' },
        { label: 'Faltas', value: 'absence' },
      ],
      admin: { description: 'Critério que gerou o alerta de risco.' },
    },
    {
      name: 'observed',
      label: 'Valor observado',
      type: 'number',
      required: true,
      admin: { placeholder: 'Ex.: 4.5', description: 'Valor observado para o critério (média ou % de faltas).' },
    },
    {
      name: 'status',
      label: 'Situação',
      type: 'select',
      required: true,
      defaultValue: 'open',
      options: [
        { label: 'Aberto', value: 'open' },
        { label: 'Confirmado', value: 'confirmed' },
        { label: 'Descartado', value: 'dismissed' },
      ],
      admin: { description: 'Situação atual do alerta.' },
    },
    {
      name: 'justification',
      label: 'Justificativa',
      type: 'textarea',
      admin: {
        placeholder: 'Descreva a justificativa da revisão...',
        description: 'Justificativa obrigatória ao confirmar ou descartar o alerta.',
      },
    },
    {
      name: 'reviewedBy',
      label: 'Revisado por',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, description: 'Usuário que revisou o alerta.' },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        if (originalDoc && data.status && data.status !== originalDoc.status) {
          if (!data.justification?.trim()) throw new APIError('Informe a justificativa.', 400)
          data.reviewedBy = req.user?.id
        }
        return data
      },
    ],
  },
}
