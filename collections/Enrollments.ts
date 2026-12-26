import { APIError, type CollectionConfig, type Where } from 'payload'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'

export const Enrollments: CollectionConfig = {
  slug: 'enrollments',
  labels: { singular: 'Matrícula', plural: 'Matrículas' },
  admin: {
    hideAPIURL: true,
    defaultColumns: ['student', 'schoolClass', 'academicYear', 'status', 'startDate'],
    description: 'Histórico de matrículas do aluno por turma e ano letivo.',
  },
  access: {
    read: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator' || u.role === 'teacher') return true
      if (u.role === 'guardian') {
        const where: Where = { 'student.guardians': { equals: u.id } }
        return where
      }
      const where: Where = { student: { equals: u.id } }
      return where
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'student',
      label: 'Aluno',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: { role: { equals: 'student' } },
      admin: { description: 'Aluno matriculado.' },
    },
    {
      name: 'schoolClass',
      label: 'Turma',
      type: 'relationship',
      relationTo: 'school-classes',
      required: true,
      admin: { description: 'Turma da matrícula.' },
    },
    {
      name: 'academicYear',
      label: 'Ano letivo',
      type: 'number',
      required: true,
      admin: { placeholder: 'Ex.: 2026', description: 'Ano letivo da matrícula.' },
    },
    {
      name: 'status',
      label: 'Situação',
      type: 'select',
      required: true,
      defaultValue: 'enrolled',
      options: [
        { label: 'Matriculado', value: 'enrolled' },
        { label: 'Transferido', value: 'transferred' },
        { label: 'Encerrado', value: 'completed' },
        { label: 'Cancelado', value: 'cancelled' },
      ],
      admin: { description: 'Situação da matrícula.' },
    },
    {
      name: 'startDate',
      label: 'Data de início',
      type: 'date',
      admin: { description: 'Data de início da matrícula.' },
    },
    {
      name: 'endDate',
      label: 'Data de encerramento',
      type: 'date',
      admin: { description: 'Data de encerramento, transferência ou cancelamento.' },
    },
    {
      name: 'notes',
      label: 'Observações',
      type: 'textarea',
      admin: { placeholder: 'Observações sobre a matrícula...', description: 'Informações adicionais opcionais.' },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.startDate && data?.endDate && String(data.endDate) < String(data.startDate)) {
          throw new Error('A data de encerramento deve ser igual ou posterior à data de início.')
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, req, operation }) => {
        const record = { ...originalDoc, ...data }
        const studentId = relId(record.student)
        const classId = relId(record.schoolClass)
        if (!studentId || !classId) return data

        const schoolClass = await req.payload.findByID({
          collection: 'school-classes',
          id: classId,
          depth: 0,
          req,
          overrideAccess: true,
        })

        // Keep academicYear aligned with selected class year.
        data.academicYear = schoolClass.year

        if (record.status === 'enrolled') {
          const existing = await req.payload.find({
            collection: 'enrollments',
            where: {
              and: [
                { student: { equals: studentId } },
                { status: { equals: 'enrolled' } },
                ...(operation === 'update' && originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
              ],
            },
            limit: 1,
            depth: 0,
            req,
            overrideAccess: true,
          })

          if (existing.docs[0]) {
            throw new APIError('O aluno já possui uma matrícula ativa. Encerre ou transfira antes de criar outra.', 400)
          }
        }

        if (['transferred', 'completed', 'cancelled'].includes(String(record.status)) && !record.endDate) {
          data.endDate = new Date().toISOString().slice(0, 10)
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        const studentId = relId(doc.student)
        if (!studentId) return

        if (doc.status === 'enrolled') {
          await req.payload.update({
            collection: 'users',
            id: studentId,
            data: { schoolClass: relId(doc.schoolClass) },
            req,
            overrideAccess: true,
            depth: 0,
          })
          return
        }

        // If this enrollment is no longer active, clear user's current class only when it points to this class.
        const student = await req.payload.findByID({
          collection: 'users',
          id: studentId,
          depth: 0,
          req,
          overrideAccess: true,
        })
        const currentClass = relId((student as { schoolClass?: unknown }).schoolClass)
        if (currentClass && currentClass === relId(doc.schoolClass)) {
          const active = await req.payload.find({
            collection: 'enrollments',
            where: {
              and: [
                { student: { equals: studentId } },
                { status: { equals: 'enrolled' } },
              ],
            },
            limit: 1,
            depth: 0,
            req,
            overrideAccess: true,
          })
          const activeClass = relId(active.docs[0]?.schoolClass)
          await req.payload.update({
            collection: 'users',
            id: studentId,
            data: { schoolClass: activeClass || null },
            req,
            overrideAccess: true,
            depth: 0,
          })
        }
      },
    ],
  },
}
