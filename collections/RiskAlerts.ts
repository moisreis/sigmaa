import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin, relId } from '../lib/access'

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
    defaultColumns: ['student', 'teachingAssignment', 'criterion', 'observed', 'status', 'updatedAt'],
    description: 'Alertas gerados por média/frequência abaixo do limite. Dados sensíveis não são usados como critério.',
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
      admin: { description: 'Atribuição (turma/disciplina) em que o risco foi identificado.', readOnly: true },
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
      admin: { description: 'Critério que gerou o alerta de risco (somente média/frequência).', readOnly: true },
    },
    {
      name: 'observed',
      label: 'Valor observado',
      type: 'number',
      required: true,
      admin: { placeholder: 'Ex.: 4.5', description: 'Valor observado para o critério (média ou % de faltas).', readOnly: true },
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
        if (operation !== 'update') return
        if (previousDoc?.status === doc.status || doc.status !== 'confirmed') return

        const studentId = relId(doc.student)
        if (!studentId) return

        const [student, assignment] = await Promise.all([
          req.payload.findByID({ collection: 'users', id: studentId, depth: 0, overrideAccess: true, req }),
          req.payload.findByID({ collection: 'teaching-assignments', id: String(relId(doc.teachingAssignment)), depth: 1, overrideAccess: true, req }),
        ]) as any[]

        const guardianIds = Array.isArray(student?.guardians) ? student.guardians.map((g: any) => relId(g)).filter(Boolean) : []
        const classId = relId(assignment?.schoolClass)
        const subject = assignment?.subject && typeof assignment.subject === 'object' ? assignment.subject.name : 'disciplina'
        const className = assignment?.schoolClass && typeof assignment.schoolClass === 'object' ? assignment.schoolClass.name : 'turma'
        const criterionLabel = doc.criterion === 'average' ? 'média' : 'frequência'
        const valueLabel = doc.criterion === 'absence' ? `${doc.observed}% de faltas` : `média ${doc.observed}`

        for (const guardianId of guardianIds) {
          await req.payload.create({
            collection: 'notifications',
            data: {
              recipient: guardianId,
              type: 'risk_confirmed',
              title: 'Alerta de risco confirmado',
              message: `Foi confirmado um alerta de ${criterionLabel} para ${student?.name || 'aluno'} (${subject}, ${className}): ${valueLabel}.`,
              read: false,
              relatedStudent: studentId,
              relatedClass: classId || undefined,
              sourceId: `risk-alert:${doc.id}:confirmed`,
            } as any,
            overrideAccess: true,
            depth: 0,
            req,
          })
        }
      },
    ],
  },
}
