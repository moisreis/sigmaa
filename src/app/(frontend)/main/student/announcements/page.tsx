import configPromise from '@payload-config'
import { getPayload } from 'payload'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import { requireStudent } from '@@/domains/identity/application/auth-actions'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'

export default async function StudentAnnouncementsPage() {
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })
  const classId = await resolveCurrentSchoolClassId({ payload, studentId: String(user.id), fallbackSchoolClass: (user as any).schoolClass })

  if (!classId) {
    return <Container.Flex variant="col" style={{ gap: 12, paddingLeft: 'var(--s-spacing-6)' }}><Heading as="h1" size="h3" font="display" weight="medium" label="Comunicados" /><p>Nenhuma turma atual encontrada.</p></Container.Flex>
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
      {res.docs.length === 0 ? <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhum comunicado.</p> : (
        <div style={{ display: 'grid', gap: 12 }}>
          {res.docs.map((a: any) => (
            <Box key={String(a.id)} padding={16}>
              <strong>{a.title}</strong>
              <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>
                {a.publishedAt ? new Date(a.publishedAt).toLocaleString('pt-BR') : ''}
                {a.author?.name ? ` · ${a.author.name}` : ''}
              </div>
              <p style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{a.message}</p>
            </Box>
          ))}
        </div>
      )}
    </Container.Flex>
  )
}
