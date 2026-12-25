import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin, relId } from '../lib/access'
import { evaluateRisk } from '../lib/evaluateRisk'
import { assertPeriodOpenForDate } from '@@/domains/governance/application/assert-period-open'
import { toDateOnly } from '@@/domains/shared/kernel/date-only'
import { logAuditChange, pickFields } from '../lib/audit'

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
  admin: { defaultColumns: ['student', 'teachingAssignment', 'date', 'present'] },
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
      admin: { description: 'Atribuição (turma, disciplina e professor) da aula.' },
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

        const [assignment, student] = await Promise.all([
          req.payload.findByID({
            collection: 'teaching-assignments',
            id: teachingAssignmentId,
            depth: 0,
            req,
            overrideAccess: true,
          }),
          req.payload.findByID({
            collection: 'users',
            id: studentId,
            depth: 0,
            req,
            overrideAccess: true,
          }),
        ])

        const reqUser = getUser(req.user)
        if (reqUser?.role === 'teacher' && relId(assignment.teacher) !== String(reqUser.id)) {
          throw new APIError('Essa turma não é sua.', 403)
        }
        if (relId(student.schoolClass) !== relId(assignment.schoolClass)) {
          throw new APIError('O aluno não pertence a essa turma.', 400)
        }

        // Mesmo dia, mesmo valor, independente do horário enviado.
        return { ...data, date: normalizedDate }
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        await logAuditChange({
          req,
          collection: 'attendance',
          action: operation === 'create' ? 'create' : 'update',
          documentId: doc.id,
          previousValues: previousDoc
            ? pickFields(previousDoc as Record<string, unknown>, ['student', 'teachingAssignment', 'date', 'present'])
            : null,
          newValues: pickFields(doc as Record<string, unknown>, ['student', 'teachingAssignment', 'date', 'present']),
          context: { student: relId(doc.student), teachingAssignment: relId(doc.teachingAssignment) },
        })

        // Notify guardians when an absence is recorded.
        if (doc.present === false && (operation === 'create' || previousDoc?.present !== false)) {
          const studentId = relId(doc.student)
          if (studentId) {
            const [student, assignment] = await Promise.all([
              req.payload.findByID({ collection: 'users', id: studentId, depth: 0, overrideAccess: true, req }),
              req.payload.findByID({ collection: 'teaching-assignments', id: String(relId(doc.teachingAssignment)), depth: 1, overrideAccess: true, req }),
            ]) as any[]
            const guardianIds = Array.isArray(student?.guardians) ? student.guardians.map((g: any) => relId(g)).filter(Boolean) : []
            const subject = assignment?.subject && typeof assignment.subject === 'object' ? assignment.subject.name : 'disciplina'
            const className = assignment?.schoolClass && typeof assignment.schoolClass === 'object' ? assignment.schoolClass.name : 'turma'
            const classId = relId(assignment?.schoolClass)
            const dateLabel = new Date(String(doc.date)).toLocaleDateString('pt-BR')
            for (const guardianId of guardianIds) {
              await req.payload.create({
                collection: 'notifications',
                data: {
                  recipient: guardianId,
                  type: 'absence',
                  title: 'Falta registrada',
                  message: `Foi registrada uma falta para ${student?.name || 'aluno'} em ${subject} (${className}) no dia ${dateLabel}.`,
                  read: false,
                  relatedStudent: studentId,
                  relatedClass: classId || undefined,
                  sourceId: `attendance:${doc.id}:absence`,
                } as any,
                overrideAccess: true,
                depth: 0,
                req,
              })
            }
          }
        }

        await evaluateRisk(req, doc.student, doc.teachingAssignment)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await logAuditChange({
          req,
          collection: 'attendance',
          action: 'delete',
          documentId: doc.id,
          previousValues: pickFields(doc as Record<string, unknown>, ['student', 'teachingAssignment', 'date', 'present']),
          newValues: null,
          context: { student: relId(doc.student), teachingAssignment: relId(doc.teachingAssignment) },
        })
      },
    ],
  },
}
