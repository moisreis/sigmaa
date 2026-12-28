import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Início',
}
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import ListCard from '@@/components/modules/list-card'
import type { SchoolClass, User } from '@@/payload-types'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'

export default async function GuardianPage() {
  const user = await requirePortalUser()
  if (user.role !== 'guardian') redirect('/main/student')

  const payload = await getPayload({ config: configPromise })
  const studentsRes = await payload.find({
    collection: 'users',
    where: {
      and: [{ role: { equals: 'student' } }, { guardians: { equals: String(user.id) } }],
    },
    depth: 1,
    limit: 100,
    sort: 'name',
    overrideAccess: true,
  })
  const students = studentsRes.docs as User[]
  const studentClasses = await Promise.all(
    students.map(async (s) => {
      const classId = await resolveCurrentSchoolClassId({ payload, studentId: String(s.id) })
      const schoolClass = classId
        ? ((await payload.findByID({
            collection: 'school-classes',
            id: classId,
            depth: 0,
            overrideAccess: true,
          }).catch(() => null)) as SchoolClass | null)
        : null
      return { student: s, className: schoolClass?.name || '' }
    }),
  )

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-4)' }}>
      <Heading
        as="h1"
        size="h3"
        font="display"
        weight="medium"
        label={`Olá, ${user.name?.split(' ')[0] || 'Responsável'}.`}
        style={{ paddingLeft: 'var(--s-spacing-2)' }}
      />
      <p style={{ color: 'var(--s-color-text-muted)', paddingLeft: 'var(--s-spacing-2)' }}>
        Selecione um aluno vinculado para consultar notas e frequência.
      </p>

      <div style={{ paddingLeft: 'var(--s-spacing-2)', maxWidth: 900, width: '100%' }}>
        <ListCard title="Alunos vinculados" emptyLabel="Nenhum aluno vinculado a esta conta.">
          {studentClasses.map(({ student: s, className }) => (
            <ListCard.Item
              key={String(s.id)}
              title={s.name || 'Aluno'}
              description={`${s.registrationNumber ? `Matrícula: ${s.registrationNumber}` : 'Sem matrícula'}${className ? ` · Turma: ${className}` : ''}`}
              href={`/main/guardian/students/${s.id}`}
              trailing={<ListCard.Badge highlight>Ver</ListCard.Badge>}
            />
          ))}
        </ListCard>
      </div>
    </Container.Flex>
  )
}
