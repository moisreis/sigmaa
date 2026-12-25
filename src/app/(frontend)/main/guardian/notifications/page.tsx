import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import { requirePortalUser } from '@@/domains/identity/application/auth-actions'

export default async function GuardianNotificationsPage() {
  const user = await requirePortalUser()
  if (user.role !== 'guardian') redirect('/main/student')
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'notifications',
    where: { recipient: { equals: String(user.id) } },
    sort: '-createdAt',
    depth: 1,
    limit: 50,
    overrideAccess: true,
  })

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Notificações" />
      {res.docs.length === 0 ? <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhuma notificação.</p> : (
        <div style={{ display: 'grid', gap: 12 }}>
          {res.docs.map((n: any) => (
            <Box key={String(n.id)} padding={16}>
              <strong>{n.title}</strong>
              <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>{n.createdAt ? new Date(n.createdAt).toLocaleString('pt-BR') : ''}</div>
              <p style={{ marginTop: 8, marginBottom: 0, whiteSpace: 'pre-wrap' }}>{n.message}</p>
            </Box>
          ))}
        </div>
      )}
    </Container.Flex>
  )
}
