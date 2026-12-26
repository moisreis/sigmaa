import { APIError, type CollectionConfig, type Where } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { assertPeriodOpenForDate } from '@@/domains/governance/application/assert-period-open-use-case'
import { toDateOnly } from '@@/domains/shared/kernel/date-only-kernel'

export const Assessments: CollectionConfig = {
  slug: 'assessments',
  labels: { singular: 'Avaliação', plural: 'Avaliações' },
  admin: { hideAPIURL: true, useAsTitle: 'title', defaultColumns: ['title', 'teachingAssignment', 'appliedOn'] },
  access: {
    read: ({ req: { user } }) => Boolean(getUser(user)),
    create: ({ req: { user } }) => {
      const role = getUser(user)?.role
      return role === 'administrator' || role === 'teacher'
    },
    update: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      if (u.role === 'teacher') {
        const where: Where = { 'teachingAssignment.teacher': { equals: u.id } }
        return where
      }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'assessments', prefix: 'ASM' }),
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição da avaliação à turma, à disciplina e ao professor.' },
    },
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
      admin: { placeholder: 'Ex.: Prova 1 - 1º bimestre', description: 'Nome da avaliação.' },
    },
    {
      name: 'weight',
      label: 'Peso',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 0,
      admin: { placeholder: 'Ex.: 1', description: 'Peso da avaliação no cálculo da média.' },
    },
    {
      name: 'maxScore',
      label: 'Nota máxima',
      type: 'number',
      required: true,
      defaultValue: 10,
      min: 0,
      admin: { placeholder: 'Ex.: 10', description: 'Nota máxima possível nesta avaliação.' },
    },
    {
      name: 'appliedOn',
      label: 'Data de aplicação',
      type: 'date',
      admin: { description: 'Data em que a avaliação foi ou será aplicada.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const record = { ...originalDoc, ...data }

        if (record.appliedOn) {
          const normalized = `${toDateOnly(record.appliedOn)}T12:00:00.000Z`
          await assertPeriodOpenForDate({
            payload: req.payload,
            date: normalized,
            req,
            message: 'O período letivo está encerrado. Não é possível criar ou alterar avaliações neste período.',
          })
          data.appliedOn = normalized
        }

        const reqUser = getUser(req.user)
        if (reqUser?.role === 'teacher') {
          const teachingAssignmentId = relId(record.teachingAssignment)
          if (!teachingAssignmentId) throw new APIError('Atribuição inválida.', 400)
          const assignment = await req.payload.findByID({
            collection: 'teaching-assignments',
            id: teachingAssignmentId,
            depth: 0,
            req,
            overrideAccess: true,
          })
          if (relId(assignment.teacher) !== String(reqUser.id)) {
            throw new APIError('Essa turma não é sua.', 403)
          }
        }
        return data
      },
    ],
  },
}
