import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { evaluateStudentRisk } from '@@/domains/performance/application/evaluate-student-risk-use-case'
import { notifyGuardiansOfAbsence } from '@@/domains/communication/application/notify-absence-use-case'
import { assertPeriodOpenForDate } from '@@/domains/governance/application/assert-period-open-use-case'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import { toDateOnly } from '@@/domains/shared/kernel/date-only-kernel'
import { recordAttendanceChange } from '@@/domains/diary/application/record-grade-attendance-change-use-case'

const read: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  if (u.role === 'administrator') return true
  if (u.role === 'teacher') {
    const where: Where = { 'teachingAssignment.teacher': { equals: u.id } }
    return where
  }
  if (u.role === 'guardian') {
    const where: Where = { 'student.guardians': { equals: u.id } }
    return where
  }
  const where: Where = { student: { equals: u.id } }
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

export const Attendance: CollectionConfig = {
  slug: 'attendance',
  labels: { singular: 'Frequência', plural: 'Frequências' },
  admin: { hideAPIURL: true, defaultColumns: ['student', 'teachingAssignment', 'date', 'present'] },
  access: {
    read,
    create: ({ req: { user } }) => {
      const role = getUser(user)?.role
      return role === 'administrator' || role === 'teacher'
    },
    update,
    delete: isAdmin,
  },
  indexes: [{ fields: ['student', 'teachingAssignment', 'date'], unique: true }],
  fields: [
    {
      name: 'teachingAssignment',
      label: 'Atribuição',
      type: 'relationship',
      relationTo: 'teaching-assignments',
      required: true,
      admin: { description: 'Atribuição da aula à turma, à disciplina e ao professor.' },
    },
    {
      name: 'student',
      label: 'Aluno',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: { role: { equals: 'student' } },
      admin: { description: 'Aluno ao qual o registro de frequência se refere.' },
    },
    {
      name: 'date',
      label: 'Data da aula',
      type: 'date',
      required: true,
      admin: { description: 'Data da aula registrada.' },
    },
    {
      name: 'present',
      label: 'Presente',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Marque se o aluno esteve presente na aula.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req, operation }) => {
        const record = { ...originalDoc, ...data }
        const teachingAssignmentId = relId(record.teachingAssignment)
        const studentId = relId(record.student)

        if (!teachingAssignmentId || !studentId || !record.date) {
          throw new APIError('Dados de frequência inválidos.', 400)
        }

        const normalizedDate = `${toDateOnly(record.date)}T12:00:00.000Z`
        await assertPeriodOpenForDate({
          payload: req.payload,
          date: normalizedDate,
          req,
          message: 'O período letivo está encerrado. Não é possível lançar ou alterar frequência.',
        })

        const [assignment, studentClassId] = await Promise.all([
          req.payload.findByID({
            collection: 'teaching-assignments',
            id: teachingAssignmentId,
            depth: 0,
            req,
            overrideAccess: true,
          }),
          resolveCurrentSchoolClassId({
            payload: req.payload,
            studentId,
            req,
          }),
        ])

        const reqUser = getUser(req.user)
        if (reqUser?.role === 'teacher' && relId(assignment.teacher) !== String(reqUser.id)) {
          throw new APIError('Essa turma não é sua.', 403)
        }
        if (!studentClassId || studentClassId !== relId(assignment.schoolClass)) {
          throw new APIError('O aluno não pertence a essa turma.', 400)
        }

        // Mesmo dia, mesmo valor, independente do horário enviado.
        return { ...data, date: normalizedDate }
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        await recordAttendanceChange({
          req,
          action: operation === 'create' ? 'create' : 'update',
          doc: doc as unknown as Record<string, unknown>,
          previousDoc: previousDoc as unknown as Record<string, unknown> | null,
        })

        await notifyGuardiansOfAbsence({
          req,
          doc: doc as unknown as Record<string, any>,
          operation,
          previousDoc: previousDoc as unknown as Record<string, any> | null,
        })

        await evaluateStudentRisk(req, doc.student, doc.teachingAssignment)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await recordAttendanceChange({
          req,
          action: 'delete',
          doc: doc as unknown as Record<string, unknown>,
        })
      },
    ],
  },
}
