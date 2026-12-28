import configPromise from '@payload-config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Comunicados',
}
import { getPayload } from 'payload'
import Heading from '@@/components/modules/heading'
import ListCard from '@@/components/modules/list-card'
import Container from '@@/components/sections/container'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'

function formatDate(value?: string | null) {
  if (!value) return { day: '--', month: '---' }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { day: '--', month: '---' }
  return {
    day: date.toLocaleDateString('pt-BR', { day: '2-digit' }),
    month: date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
  }
}

export default async function StudentAnnouncementsPage() {
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })
  const classId = await resolveCurrentSchoolClassId({ payload, studentId: String(user.id) })

  if (!classId) {
    return (
      <Container.Flex variant="col" style={{ gap: 12, paddingLeft: 'var(--s-spacing-6)' }}>
        <Heading as="h1" size="h3" font="display" weight="medium" label="Comunicados" />
        <p>Nenhuma turma atual encontrada.</p>
      </Container.Flex>
    )
  }

  const res = await payload.find({
    collection: 'announcements',
    where: { class: { equals: classId } },
    sort: '-publishedAt',
    depth: 1,
    limit: 50,
    overrideAccess: true,
  })

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Comunicados da turma" />
      <ListCard title="Avisos" emptyLabel="Nenhum comunicado.">
        {res.docs.map((a) => {
          const doc = a as { id: string | number; title?: string; message?: string; publishedAt?: string | null; author?: { name?: string | null } | string | null }
          const date = formatDate(doc.publishedAt)
          const authorName = doc.author && typeof doc.author === 'object' ? doc.author.name : undefined
          return (
            <ListCard.Item
              key={String(doc.id)}
              leading={<ListCard.Date day={date.day} month={date.month} />}
              title={doc.title || 'Comunicado'}
              description={doc.message || ''}
              trailing={authorName ? <ListCard.Badge>{authorName}</ListCard.Badge> : undefined}
            />
          )
        })}
      </ListCard>
    </Container.Flex>
  )
}
