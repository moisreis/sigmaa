import { File02Icon } from '@hugeicons/core-free-icons'
import { Metadata } from 'next'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import Container from '@@/components/sections/container'
import Heading from '@@/components/modules/heading'
import StatCard from '@@/components/modules/stat-card'
import Button from '@@/components/modules/button'

export const metadata: Metadata = {
  title: 'Documentos',
}

export default async function StudentDocumentsPage() {
  const user = await requireStudent()
  const id = String(user.id)
  const items = [
    {
      title: 'Boletim escolar',
      href: `/api/documents/report-card/${id}`,
      desc: 'Notas, médias e frequência por disciplina e período.',
    },
    {
      title: 'Declaração de matrícula',
      href: `/api/documents/enrollment-declaration/${id}`,
      desc: 'Declaração de vínculo e matrícula atuais.',
    },
    {
      title: 'Histórico escolar',
      href: `/api/documents/transcript/${id}`,
      desc: 'Histórico de matrículas e resultados consolidados.',
    },
  ]

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)', paddingRight: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Documentos" />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 'var(--s-spacing-6)',
          width: '100%',
          alignItems: 'stretch',
        }}
      >
        {items.map((it) => (
          <div key={it.href} style={{ minWidth: 0, width: '100%', height: '100%' }}>
            <StatCard
              label="Documento"
              value={it.title}
              hint={it.desc}
              tone="accent"
              icon={<Button.Icon icon={File02Icon} />}
              action={{ label: 'Abrir PDF', href: it.href, external: true }}
            />
          </div>
        ))}
      </div>
    </Container.Flex>
  )
}
