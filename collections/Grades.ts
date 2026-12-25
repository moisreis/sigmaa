import { APIError, type Access, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin, relId } from '../lib/access'
import { evaluateRisk } from '../lib/evaluateRisk'
import { assertPeriodOpenForDate } from '@@/domains/governance/application/assert-period-open'
import { toDateOnly } from '@@/domains/shared/kernel/date-only'
import { logAuditChange, pickFields } from '../lib/audit'

const teacherPath = 'assessment.teachingAssignment.teacher'

const read: Access = ({ req: { user } }) => {
  const u = getUser(user)
  if (!u) return false
  if (u.role === 'administrator') return true
  if (u.role === 'teacher') {
    const where: Where = { [teacherPath]: { equals: u.id } }
    return where
  }
  if (u.role === 'guardian') {
    const where: Where = { 'student.guardians': { equals: u.id } }
    return where
  }
  const where: Where = { student: { equals: u.id } }
  return where
}

export const Grades: CollectionConfig = {
  slug: 'grades',
  labels: { singular: 'Nota', plural: 'Notas' },
  admin: { defaultColumns: ['student', 'assessment', 'score'] },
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
  indexes: [{ fields: ['assessment', 'student'], unique: true }],
  fields: [
    {
      name: 'assessment',
      label: 'Avaliação',
      type: 'relationship',
      relationTo: 'assessments',
      required: true,
      admin: { description: 'Avaliação à qual esta nota pertence.' },
    },
    {
      name: 'student',
      label: 'Aluno',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: { role: { equals: 'student' } },
      admin: { description: 'Aluno avaliado.' },
    },
    {
      name: 'score',
      label: 'Nota',
      type: 'number',
      required: true,
      min: 0,
      admin: { placeholder: 'Ex.: 8.5', description: 'Nota obtida pelo aluno.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const record = { ...originalDoc, ...data }
        const assessmentId = relId(record.assessment)
        const studentId = relId(record.student)

        if (!assessmentId || !studentId || typeof record.score !== 'number') {
          throw new APIError('Dados da nota inválidos.', 400)
        }

        const assessment = await req.payload.findByID({
          collection: 'assessments',
          id: assessmentId,
          depth: 0,
          req,
          overrideAccess: true,
        })
        const assignmentId = relId(assessment.teachingAssignment)
        if (!assignmentId) {
          throw new APIError('Avaliação sem atribuição válida.', 400)
        }

        if (assessment.appliedOn) {
          await assertPeriodOpenForDate({
            payload: req.payload,
            date: `${toDateOnly(assessment.appliedOn)}T12:00:00.000Z`,
            req,
            message: 'O período letivo está encerrado. Não é possível lançar ou alterar notas neste período.',
          })
        }

        const [assignment, student] = await Promise.all([
          req.payload.findByID({
            collection: 'teaching-assignments',
            id: assignmentId,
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
        if (typeof assessment.maxScore === 'number' && record.score > assessment.maxScore) {
          throw new APIError(`A nota máxima é ${assessment.maxScore}.`, 400)
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        await logAuditChange({
          req,
          collection: 'grades',
          action: operation === 'create' ? 'create' : 'update',
          documentId: doc.id,
          previousValues: previousDoc
            ? pickFields(previousDoc as Record<string, unknown>, ['student', 'assessment', 'score'])
            : null,
          newValues: pickFields(doc as Record<string, unknown>, ['student', 'assessment', 'score']),
          context: { student: relId(doc.student), assessment: relId(doc.assessment) },
        })

        const assessment = await req.payload.findByID({
          collection: 'assessments',
          id: relId(doc.assessment) as string,
          depth: 0,
          req,
          overrideAccess: true,
        })
        await evaluateRisk(req, doc.student, assessment.teachingAssignment)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await logAuditChange({
          req,
          collection: 'grades',
          action: 'delete',
          documentId: doc.id,
          previousValues: pickFields(doc as Record<string, unknown>, ['student', 'assessment', 'score']),
          newValues: null,
          context: { student: relId(doc.student), assessment: relId(doc.assessment) },
        })
      },
    ],
  },
}
