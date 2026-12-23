import Link from 'next/link'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { ArrowUpRight } from '@hugeicons/core-free-icons'
import Heading from '@@/components/modules/heading'
import StatCard from '@@/components/modules/stat-card'
import { ChartBar } from '@@/components/modules/chart'
import Button from '@@/components/modules/button'
import Container from '@@/components/sections/container'
import { requireStudent } from '@/lib/auth'
import type {
  Assessment,
  Grade,
  Subject,
  TeachingAssignment,
  User,
} from '@@/payload-types'
import { resolveCurrentSchoolClassId } from '@@/lib/academic'

type AssignmentDoc = Omit<TeachingAssignment, 'subject' | 'teacher'> & {
  subject: string | Subject
  teacher: string | User
}

type GradeDoc = Omit<Grade, 'assessment'> & {
  assessment:
    | string
    | (Omit<Assessment, 'teachingAssignment'> & { teachingAssignment: string | TeachingAssignment })
}

function relId(value: unknown): string | null {
  if (!value) return null
  if (typeof value === 'string') return value
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return id ? String(id) : null
  }
  return null
}

function formatDateLabel(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export default async function SubjectsPage() {
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })

  const student = (await payload.findByID({
    collection: 'users',
    id: String(user.id),
    depth: 0,
    overrideAccess: true,
  })) as User

  const schoolClassId = await resolveCurrentSchoolClassId({
    payload,
    studentId: String(student.id),
    fallbackSchoolClass: student.schoolClass,
  })

  const assignments = schoolClassId
    ? (((
        await payload.find({
          collection: 'teaching-assignments',
          where: { schoolClass: { equals: schoolClassId } },
          depth: 1,
          limit: 200,
          pagination: false,
          overrideAccess: true,
        })
      ).docs || []) as AssignmentDoc[])
    : []

  const assignmentIds = assignments.map((a) => String(a.id))

  const grades = assignmentIds.length
    ? (((
        await payload.find({
          collection: 'grades',
          where: {
            and: [{ student: { equals: String(student.id) } }, { assessment: { exists: true } }],
          },
          depth: 2,
          limit: 500,
          pagination: false,
          overrideAccess: true,
        })
      ).docs || []) as GradeDoc[])
    : []

  const gradesByAssignment = new Map<string, GradeDoc[]>()
  for (const grade of grades) {
    const assessment = typeof grade.assessment === 'object' ? grade.assessment : null
    const assignmentId = relId(assessment?.teachingAssignment)
    if (!assignmentId || !assignmentIds.includes(assignmentId)) continue
    const list = gradesByAssignment.get(assignmentId) || []
    list.push(grade)
    gradesByAssignment.set(assignmentId, list)
  }

  const cards = assignments
    .map((assignment) => {
      const subject = typeof assignment.subject === 'object' ? assignment.subject : null
      const teacher = typeof assignment.teacher === 'object' ? assignment.teacher : null
      if (!subject) return null

      const subjectGrades = (gradesByAssignment.get(String(assignment.id)) || [])
        .slice()
        .sort((a, b) => {
          const aAssessment = typeof a.assessment === 'object' ? a.assessment : null
          const bAssessment = typeof b.assessment === 'object' ? b.assessment : null
          const aDate = aAssessment?.appliedOn || a.createdAt || ''
          const bDate = bAssessment?.appliedOn || b.createdAt || ''
          return new Date(aDate).getTime() - new Date(bDate).getTime()
        })
        .slice(-6)

      const chartData = subjectGrades.map((grade) => {
        const assessment = typeof grade.assessment === 'object' ? grade.assessment : null
        return {
          label: formatDateLabel(assessment?.appliedOn || grade.createdAt),
          value: typeof grade.score === 'number' ? grade.score : Number(grade.score || 0),
        }
      })

      return {
        id: String(subject.id),
        subjectName: subject.name || 'Disciplina',
        teacherName: teacher?.name || 'Professor não definido',
        chartData,
      }
    })
    .filter((v): v is NonNullable<typeof v> => Boolean(v))

  // Deduplicate by subject (in case of data oddities) keeping first.
  const seen = new Set<string>()
  const uniqueCards = cards.filter((card) => {
    if (seen.has(card.id)) return false
    seen.add(card.id)
    return true
  })

  return (
    <>
      <Container.Flex
        variant="row"
        style={{
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 'var(--s-spacing-4)',
        }}
      >
        <Heading
          as="h1"
          size="h3"
          font="display"
          weight="medium"
          label="Disciplinas"
          style={{
            marginBottom: 'var(--s-spacing-4)',
            paddingLeft: 'var(--s-spacing-2)',
          }}
        />
      </Container.Flex>
      <Container.Flex
        variant="row"
        style={{
          gap: 'var(--s-spacing-4)',
          padding: '0',
          paddingLeft: 'var(--s-spacing-4)',
          width: '100%',
          flexWrap: 'wrap',
        }}
      >
        {uniqueCards.length === 0 ? (
          <p style={{ paddingLeft: 'var(--s-spacing-2)', color: 'var(--s-color-text-muted)' }}>
            Nenhuma disciplina encontrada.
          </p>
        ) : (
          uniqueCards.map((card) => (
            <Link
              key={card.id}
              href={`/main/student/subjects/${card.id}`}
              style={{ textDecoration: 'none', color: 'inherit', width: 'min(100%, 360px)' }}
            >
              <StatCard
                label={card.teacherName}
                value={card.subjectName}
                tone="accent"
                icon={<Button.Icon icon={ArrowUpRight} />}
                chart={
                  card.chartData.length > 0 ? (
                    <ChartBar data={card.chartData} showTooltip />
                  ) : undefined
                }
              />
            </Link>
          ))
        )}
      </Container.Flex>
    </>
  )
}
