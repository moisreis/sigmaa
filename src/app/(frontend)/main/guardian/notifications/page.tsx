import configPromise from '@payload-config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Notificações',
}
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import ListCard from '@@/components/modules/list-card'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'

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
      <ListCard title="Notificações" emptyLabel="Nenhuma notificação.">
        {res.docs.map((n: any) => {
          const date = n.createdAt ? new Date(n.createdAt) : null
          const day = date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('pt-BR', { day: '2-digit' }) : '--'
          const month = date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') : '---'
          return (
            <ListCard.Item
              key={String(n.id)}
              leading={<ListCard.Date day={day} month={month} />}
              title={n.title}
              description={n.message}
              trailing={n.read ? undefined : <ListCard.Badge highlight>Novo</ListCard.Badge>}
            />
          )
        })}
      </ListCard>
    </Container.Flex>
  )
}
