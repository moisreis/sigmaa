import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import { requireStudent } from '@/lib/auth'
import type { Subject, TeachingAssignment, User } from '@@/payload-types'
import { resolveCurrentSchoolClassId } from '@@/lib/academic'

type PageProps = {
  params: Promise<{ id: string }>
}

type AssignmentDoc = Omit<TeachingAssignment, 'subject' | 'teacher'> & {
  subject: string | Subject
  teacher: string | User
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

export default async function SubjectDetailPage({ params }: PageProps) {
  const { id } = await params
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })

  const student = (await payload.findByID({
    collection: 'users',
    id: String(user.id),
    depth: 0,
    overrideAccess: true,
  })) as User

  const subject = (await payload
    .findByID({
      collection: 'subjects',
      id,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as Subject | null

  if (!subject) notFound()

  const schoolClassId = await resolveCurrentSchoolClassId({
    payload,
    studentId: String(student.id),
    fallbackSchoolClass: student.schoolClass,
  })
  const assignment = schoolClassId
    ? (((
        await payload.find({
          collection: 'teaching-assignments',
          where: {
            and: [{ schoolClass: { equals: schoolClassId } }, { subject: { equals: id } }],
          },
          depth: 1,
          limit: 1,
          pagination: false,
          overrideAccess: true,
        })
      ).docs?.[0] || null) as AssignmentDoc | null)
    : null

  const teacherName =
    assignment && typeof assignment.teacher === 'object' ? assignment.teacher.name : 'Professor não definido'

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
          label={subject.name}
          style={{
            marginBottom: 'var(--s-spacing-4)',
            paddingLeft: 'var(--s-spacing-2)',
          }}
        />
      </Container.Flex>
      <Container.Flex
        variant="col"
        style={{ gap: 'var(--s-spacing-2)', paddingLeft: 'var(--s-spacing-4)' }}
      >
        <p style={{ color: 'var(--s-color-text-muted)' }}>Professor</p>
        <p>{teacherName}</p>
      </Container.Flex>
    </>
  )
}
