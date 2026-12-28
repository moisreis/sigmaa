import configPromise from '@payload-config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Documentos',
}
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import Container from '@@/components/sections/container'
import Heading from '@@/components/modules/heading'
import StatCard from '@@/components/modules/stat-card'
import Button from '@@/components/modules/button'
import { File02Icon } from '@hugeicons/core-free-icons'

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
      {students.docs.length === 0 ? (
        <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhum aluno vinculado.</p>
      ) : (
        <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-6)', width: '100%' }}>
          {students.docs.map((s: any) => {
            const id = String(s.id)
            const items = [
              { title: 'Boletim', href: `/api/documents/report-card/${id}`, desc: 'Notas e frequência.' },
              { title: 'Declaração de matrícula', href: `/api/documents/enrollment-declaration/${id}`, desc: 'Vínculo e matrícula atuais.' },
              { title: 'Histórico escolar', href: `/api/documents/transcript/${id}`, desc: 'Histórico consolidado.' },
            ]
            return (
              <Container.Flex key={id} variant="col" style={{ gap: 'var(--s-spacing-3)', width: '100%' }}>
                <Heading as="h2" size="h4" font="display" weight="medium" label={s.name || 'Aluno'} />
                <Container.Flex variant="row" style={{ gap: 'var(--s-spacing-4)', flexWrap: 'wrap', width: '100%' }}>
                  {items.map((it) => (
                    <div key={it.href} style={{ width: 'min(100%, 320px)' }}>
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
                </Container.Flex>
              </Container.Flex>
            )
          })}
        </Container.Flex>
      )}
    </Container.Flex>
  )
}
