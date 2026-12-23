import { requirePortalUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'

export default async function GuardianPage() {
  const user = await requirePortalUser()
  if (user.role !== 'guardian') redirect('/main/student')

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-4)' }}>
      <Heading
        as="h1"
        size="h3"
        font="display"
        weight="medium"
        label={`Olá, ${user.name?.split(' ')[0] || 'Responsável'}.`}
      />
      <p style={{ color: 'var(--s-color-text-muted)' }}>
        Área do responsável em construção. Em breve você poderá acompanhar comunicados e os dados dos alunos vinculados.
      </p>
    </Container.Flex>
  )
}
