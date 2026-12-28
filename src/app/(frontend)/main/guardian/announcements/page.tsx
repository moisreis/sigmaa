import configPromise from '@payload-config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Comunicados',
}
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import ListCard from '@@/components/modules/list-card'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'

function formatDate(value?: string | null) {
  if (!value) return { day: '--', month: '---' }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { day: '--', month: '---' }
  return {
    day: date.toLocaleDateString('pt-BR', { day: '2-digit' }),
    month: date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
  }
}

export default async function GuardianAnnouncementsPage() {
  const user = await requirePortalUser()
  if (user.role !== 'guardian') redirect('/main/student')
  const payload = await getPayload({ config: configPromise })

  const students = await payload.find({
    collection: 'users',
    where: { and: [{ role: { equals: 'student' } }, { guardians: { equals: String(user.id) } }] },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })

  const classIds = new Set<string>()
  for (const s of students.docs as any[]) {
    const enrollments = await payload.find({
      collection: 'enrollments',
      where: { and: [{ student: { equals: s.id } }, { status: { equals: 'enrolled' } }] },
      limit: 1,
      sort: '-createdAt',
      depth: 0,
      overrideAccess: true,
    })
    const classId = relId((enrollments.docs[0] as any)?.schoolClass)
    if (classId) classIds.add(classId)
  }

  const res = classIds.size ? await payload.find({
    collection: 'announcements',
    where: { class: { in: [...classIds] } },
    sort: '-publishedAt',
    depth: 1,
    limit: 100,
    overrideAccess: true,
  }) : { docs: [] as any[] }

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Comunicados" />
      <ListCard title="Avisos" emptyLabel="Nenhum comunicado.">
        {res.docs.map((a: any) => {
          const date = formatDate(a.publishedAt)
          const className = a.class?.name ? `Turma: ${a.class.name}` : ''
          const author = a.author?.name ? a.author.name : ''
          const meta = [className, author].filter(Boolean).join(' · ')
          return (
            <ListCard.Item
              key={String(a.id)}
              leading={<ListCard.Date day={date.day} month={date.month} />}
              title={a.title}
              description={`${meta ? `${meta} — ` : ''}${a.message || ''}`}
              trailing={a.class?.name ? <ListCard.Badge>{a.class.name}</ListCard.Badge> : undefined}
            />
          )
        })}
      </ListCard>
    </Container.Flex>
  )
}
