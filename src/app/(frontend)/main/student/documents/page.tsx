import { requireStudent } from '@@/domains/identity/application/auth-action'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import Heading from '@@/components/modules/heading'

export default async function StudentDocumentsPage() {
  const user = await requireStudent()
  const id = String(user.id)
  const items = [
    { title: 'Boletim escolar', href: `/api/documents/report-card/${id}`, desc: 'Notas, médias e frequência por disciplina e período.' },
    { title: 'Declaração de matrícula', href: `/api/documents/enrollment-declaration/${id}`, desc: 'Declaração de vínculo e matrícula atuais.' },
    { title: 'Histórico escolar', href: `/api/documents/transcript/${id}`, desc: 'Histórico de matrículas e resultados consolidados.' },
  ]

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Documentos" />
      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((it) => (
          <Box key={it.href} padding={16}>
            <strong>{it.title}</strong>
            <p style={{ margin: '6px 0 10px', color: 'var(--s-color-text-muted)' }}>{it.desc}</p>
            <a href={it.href} target="_blank" rel="noreferrer">Abrir PDF</a>
          </Box>
        ))}
      </div>
    </Container.Flex>
  )
}
