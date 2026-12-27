import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { assertPeriodOpenForDate } from '@@/domains/governance/application/assert-period-open-use-case'
import { findDefaultAcademicPeriod } from '@@/domains/governance/infrastructure/academic-period-repository'
import { buildAssessmentCode } from '@@/domains/assessment/domain/assessment-code-domain'
import { toDateOnly } from '@@/domains/shared/kernel/date-only-kernel'

const teacherPath = 'teachingAssignment.teacher'

const read: Access = ({ req: { user } }) => Boolean(getUser(user))

export const Assessments: CollectionConfig = {
  slug: 'assessments',
  labels: { singular: 'Avaliação', plural: 'Avaliações' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'code',
    defaultColumns: ['code', 'teachingAssignment', 'academicPeriod', 'appliedOn'],
  },
  access: {
    read,
    create: ({ req: { user } }) => {
      const role = getUser(user)?.role
      return role === 'administrator' || role === 'teacher'
    },
    update: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      if (u.role === 'teacher') {
        const where: Where = { [teacherPath]: { equals: u.id } }
        return where
      }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'assessments', prefix: 'ASM' }),
    {
      name: 'code',
      label: 'Código da avaliação',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
        description:
          'Gerado automaticamente com a matrícula do professor, a turma, o período letivo e a ordem da avaliação.',
      },
    },
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição da avaliação à turma, à disciplina e ao professor.' },
    },
    {
      name: 'academicPeriod',
      label: 'Período letivo',
      type: 'relationship',
      relationTo: 'academic-periods',
      required: true,
      admin: {
        description:
          'Período letivo ao qual a avaliação pertence. Preenchido automaticamente pela data de aplicação.',
      },
    },
    {
      name: 'weight',
      label: 'Peso',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 0,
      admin: {
        placeholder: 'Ex.: 1',
        description:
          'Define quanto esta avaliação pesa na média ponderada. Peso 2 vale o dobro de peso 1: com notas 8 (peso 1) e 6 (peso 2), a média é (8×1 + 6×2) ÷ (1 + 2) = 6,7, enquanto com peso 1 nas duas seria 7,0. Se a Instituição usar média aritmética simples, o peso não altera o resultado.',
      },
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
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data) return data
        const record = { ...originalDoc, ...data }
        if (relId(record.academicPeriod)) return data
        const day = toDateOnly(record.appliedOn || new Date())
        const period = await findDefaultAcademicPeriod({ payload: req.payload, day, req })
        if (period) data.academicPeriod = String(period.id)
        return data
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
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
        const teachingAssignmentId = relId(record.teachingAssignment)
        const periodId = relId(record.academicPeriod)
        if (!teachingAssignmentId) throw new APIError('Atribuição inválida.', 400)
        if (!periodId) throw new APIError('Período letivo não encontrado para a data informada.', 400)

        const assignment = await req.payload.findByID({
          collection: 'teaching-assignments',
          id: teachingAssignmentId,
          depth: 0,
          req,
          overrideAccess: true,
        })
        if (reqUser?.role === 'teacher' && relId(assignment.teacher) !== String(reqUser.id)) {
          throw new APIError('Essa turma não é sua.', 403)
        }

        const [teacher, schoolClass, period, existing] = await Promise.all([
          req.payload.findByID({
            collection: 'users',
            id: relId(assignment.teacher) as string,
            depth: 0,
            req,
            overrideAccess: true,
          }),
          req.payload.findByID({
            collection: 'school-classes',
            id: relId(assignment.schoolClass) as string,
            depth: 0,
            req,
            overrideAccess: true,
          }),
          req.payload.findByID({
            collection: 'academic-periods',
            id: periodId,
            depth: 0,
            req,
            overrideAccess: true,
          }),
          req.payload.find({
            collection: 'assessments',
            where: {
              and: [
                { teachingAssignment: { equals: teachingAssignmentId } },
                { academicPeriod: { equals: periodId } },
                ...(operation === 'update' && originalDoc?.id
                  ? [{ id: { not_equals: originalDoc.id } }]
                  : []),
              ],
            },
            limit: 0,
            depth: 0,
            req,
            overrideAccess: true,
          }),
        ])

        data.code = buildAssessmentCode({
          teacherRegistrationNumber: (teacher as { registrationNumber?: string }).registrationNumber,
          classCode: (schoolClass as { name?: string }).name,
          periodCode: (period as { registrationNumber?: string }).registrationNumber,
          order: (existing.totalDocs ?? 0) + 1,
        })
        return data
      },
    ],
  },
}
