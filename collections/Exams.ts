import type { Access, CollectionConfig } from 'payload'
import { buildExamCode } from '@@/domains/assessment/domain/exam-code-domain'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { isAdmin } from './Users'

const isStaff: Access = ({ req: { user } }) =>
  user?.role === 'administrator' || user?.role === 'teacher'

export const Exams: CollectionConfig = {
  slug: 'exams',
  labels: { singular: 'Prova', plural: 'Provas' },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'code',
    defaultColumns: ['code', 'assessment', 'registrationNumber'],
    components: {
      edit: {
        beforeDocumentControls: ['/src/components/admin/ExamActions#default'],
      },
    },
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: ({ req: { user } }) => {
      if (user?.role === 'administrator') return true
      if (user?.role === 'teacher') return { createdBy: { equals: user.id } }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    registrationNumberField({ collection: 'exams', prefix: 'EXM' }),
    {
      name: 'code',
      label: 'Código da prova',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
        description: 'Gerado automaticamente a partir da avaliação e da ordem desta prova.',
      },
    },
    {
      name: 'assessment',
      label: 'Avaliação',
      type: 'relationship',
      relationTo: 'assessments',
      required: true,
      unique: true,
      admin: {
        description: 'Avaliação vinculada a esta prova. Define o período, a turma, a disciplina e o professor.',
      },
    },
    {
      name: 'subject',
      label: 'Disciplina',
      type: 'relationship',
      relationTo: 'subjects',
      admin: { readOnly: true, description: 'Preenchida automaticamente pela atribuição da avaliação.' },
    },
    {
      name: 'schoolClass',
      label: 'Turma',
      type: 'relationship',
      relationTo: 'school-classes',
      admin: { readOnly: true, description: 'Preenchida automaticamente pela atribuição da avaliação.' },
    },
    {
      name: 'teacher',
      label: 'Professor',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, description: 'Preenchido automaticamente pela atribuição da avaliação.' },
    },
    {
      name: 'instructions',
      label: 'Instruções',
      type: 'textarea',
      admin: { placeholder: 'Orientações para os alunos...', description: 'Instruções exibidas na prova.' },
    },
    {
      name: 'questions',
      label: 'Questões',
      type: 'array',
      minRows: 1,
      admin: { description: 'Questões que compõem a prova.' },
      fields: [
        {
          name: 'question',
          label: 'Questão',
          type: 'relationship',
          relationTo: 'questions',
          required: true,
          admin: { description: 'Selecione uma questão do banco.' },
        },
        {
          name: 'points',
          label: 'Valor',
          type: 'number',
          required: true,
          defaultValue: 1,
          min: 0,
          admin: { placeholder: 'Ex.: 1', description: 'Pontuação desta questão na prova.' },
        },
      ],
    },
    {
      name: 'createdBy',
      label: 'Criado por',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, description: 'Usuário que criou a prova.' },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        if (operation === 'create' && req.user) data.createdBy = req.user.id
        const assessmentId = relId(data.assessment ?? originalDoc?.assessment)
        if (!assessmentId) return data

        const assessment = await req.payload.findByID({
          collection: 'assessments',
          id: assessmentId,
          depth: 0,
          req,
          overrideAccess: true,
        })
        const assignmentId = relId(assessment.teachingAssignment)
        if (!assignmentId) return data

        const [assignment, existing] = await Promise.all([
          req.payload.findByID({
            collection: 'teaching-assignments',
            id: assignmentId,
            depth: 0,
            req,
            overrideAccess: true,
          }),
          req.payload.find({
            collection: 'exams',
            where: {
              and: [
                { assessment: { equals: assessmentId } },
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

        data.subject = relId(assignment.subject)
        data.schoolClass = relId(assignment.schoolClass)
        data.teacher = relId(assignment.teacher)
        data.code = buildExamCode(
          (assessment as { code?: string }).code,
          (existing.totalDocs ?? 0) + 1,
        )
        return data
      },
    ],
  },
}
