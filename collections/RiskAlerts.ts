import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { notifyGuardiansOfConfirmedRisk } from '@@/domains/communication/application/notify-confirmed-risk-use-case'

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

const update: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  if (u.role === 'administrator') return true
  if (u.role === 'teacher') {
    const where: Where = { 'teachingAssignment.teacher': { equals: u.id } }
    return where
  }
  return false
}

export const RiskAlerts: CollectionConfig = {
  slug: 'risk-alerts',
  labels: { singular: 'Alerta de risco', plural: 'Alertas de risco' },
  admin: {
    hideAPIURL: true,
    defaultColumns: ['student', 'teachingAssignment', 'criterion', 'observed', 'status', 'updatedAt'],
    description: 'Alertas gerados por média ou frequência abaixo do limite. Dados sensíveis não são usados como critério.',
  },
  access: { read, create: isAdmin, update, delete: isAdmin },
  indexes: [{ fields: ['student', 'teachingAssignment', 'criterion'], unique: true }],
  fields: [
    {
      name: 'student',
      label: 'Aluno',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: { description: 'Aluno relacionado ao alerta.', readOnly: true },
    },
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição de turma e disciplina em que o risco foi identificado.', readOnly: true },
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
      admin: { description: 'Critério que gerou o alerta de risco, limitado a média ou frequência.', readOnly: true },
    },
    {
      name: 'observed',
      label: 'Valor observado',
      type: 'number',
      required: true,
      admin: { placeholder: 'Ex.: 4.5', description: 'Valor observado para o critério: média ou percentual de faltas.', readOnly: true },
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
        description: 'Obrigatória ao confirmar ou descartar o alerta.',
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
      ({ data, originalDoc, req, operation }) => {
        if (operation === 'update') {
          const nextStatus = data?.status ?? originalDoc?.status
          const prevStatus = originalDoc?.status
          if (nextStatus !== prevStatus) {
            const justification = String(data?.justification ?? originalDoc?.justification ?? '').trim()
            if (!justification) throw new APIError('Informe a justificativa da revisão.', 400)
            data.justification = justification
            data.reviewedBy = req.user?.id
          }
          // preserve system-managed fields on review
          data.student = originalDoc?.student
          data.teachingAssignment = originalDoc?.teachingAssignment
          data.criterion = originalDoc?.criterion
          data.observed = originalDoc?.observed
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        await notifyGuardiansOfConfirmedRisk({
          req,
          doc: doc as unknown as Record<string, any>,
          previousDoc: previousDoc as unknown as Record<string, any> | null,
          operation,
        })
      },
    ],
  },
}
