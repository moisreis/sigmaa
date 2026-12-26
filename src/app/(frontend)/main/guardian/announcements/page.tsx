import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'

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
    const classId = relId((enrollments.docs[0] as any)?.schoolClass) || relId(s.schoolClass)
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
      {res.docs.length === 0 ? <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhum comunicado.</p> : (
        <div style={{ display: 'grid', gap: 12 }}>
          {res.docs.map((a: any) => (
            <Box key={String(a.id)} padding={16}>
              <strong>{a.title}</strong>
              <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>
                {a.class?.name ? `Turma: ${a.class.name} · ` : ''}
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
