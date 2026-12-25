import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import { requirePortalUser } from '@@/domains/identity/application/auth-actions'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import Heading from '@@/components/modules/heading'

export default async function GuardianDocumentsPage() {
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

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Documentos dos alunos" />
      {students.docs.length === 0 ? <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhum aluno vinculado.</p> : (
        <div style={{ display: 'grid', gap: 12 }}>
          {students.docs.map((s: any) => {
            const id = String(s.id)
            return (
              <Box key={id} padding={16}>
                <strong>{s.name || 'Aluno'}</strong>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
                  <a href={`/api/documents/report-card/${id}`} target="_blank" rel="noreferrer">Boletim</a>
                  <a href={`/api/documents/enrollment-declaration/${id}`} target="_blank" rel="noreferrer">Declaração de matrícula</a>
                  <a href={`/api/documents/transcript/${id}`} target="_blank" rel="noreferrer">Histórico escolar</a>
                </div>
              </Box>
            )
          })}
        </div>
      )}
    </Container.Flex>
  )
}
