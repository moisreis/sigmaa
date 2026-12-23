import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin } from '../lib/access'

const read: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  if (u.role === 'administrator') return true
  if (u.role === 'teacher') {
    const where: Where = { 'teachingAssignment.teacher': { equals: u.id } }
    return where
  }
  // Alunos e responsáveis veem apenas alertas confirmados.
  const ownerField = u.role === 'guardian' ? 'student.guardians' : 'student'
  const where: Where = {
    and: [{ [ownerField]: { equals: u.id } }, { status: { equals: 'confirmed' } }],
  }
  return where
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
        if (originalDoc && data?.status && data.status !== originalDoc.status) {
          if (!data.justification?.trim()) throw new APIError('Informe a justificativa.', 400)
          data.reviewedBy = req.user?.id
        }
        return data
      },
    ],
  },
}
