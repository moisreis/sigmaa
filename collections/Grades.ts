import { APIError, type Access, type CollectionConfig } from 'payload'
import { isAdmin } from './Users'
import { evaluateRisk } from '@@/lib/evaluateRisk'

const teacherPath = 'assessment.teachingAssignment.teacher'

const read: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'administrator') return true
  if (user.role === 'teacher') return { [teacherPath]: { equals: user.id } }
  if (user.role === 'guardian') return { 'student.guardians': { equals: user.id } }
  return { student: { equals: user.id } }
}

export const Grades: CollectionConfig = {
  slug: 'grades',
  labels: { singular: 'Nota', plural: 'Notas' },
  admin: { defaultColumns: ['student', 'assessment', 'score'] },
  access: {
    read,
    create: ({ req: { user } }) => user?.role === 'administrator' || user?.role === 'teacher',
    update: ({ req: { user } }) => {
      if (user?.role === 'administrator') return true
      if (user?.role === 'teacher') return { [teacherPath]: { equals: user.id } }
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
        const assessment = await req.payload.findByID({
          collection: 'assessments',
          id: record.assessment,
          depth: 0,
          req,
        })
        const [assignment, student] = await Promise.all([
          req.payload.findByID({
            collection: 'teaching-assignments',
            id: assessment.teachingAssignment as string,
            depth: 0,
            req,
          }),
          req.payload.findByID({ collection: 'users', id: record.student, depth: 0, req }),
        ])

        if (req.user?.role === 'teacher' && assignment.teacher !== req.user.id) {
          throw new APIError('Essa turma não é sua.', 403)
        }
        if (student.schoolClass !== assignment.schoolClass) {
          throw new APIError('O aluno não pertence a essa turma.', 400)
        }
        if (record.score > assessment.maxScore) {
          throw new APIError(`A nota máxima é ${assessment.maxScore}.`, 400)
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        const assessment = await req.payload.findByID({
          collection: 'assessments',
          id: doc.assessment,
          depth: 0,
          req,
        })
        await evaluateRisk(req, doc.student, assessment.teachingAssignment as string)
      },
    ],
  },
}
