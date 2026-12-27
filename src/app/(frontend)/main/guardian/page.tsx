import Link from 'next/link'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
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
      />
      <p style={{ color: 'var(--s-color-text-muted)' }}>
        Selecione um aluno vinculado para consultar notas e frequência.
      </p>

      {students.length === 0 ? (
        <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhum aluno vinculado a esta conta.</p>
      ) : (
        <div style={{ display: 'grid', gap: 12, maxWidth: 900 }}>
          {studentClasses.map(({ student: s, className }) => (
            <Link key={String(s.id)} href={`/main/guardian/students/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Box padding={16}>
                <strong>{s.name}</strong>
                <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>
                  {s.registrationNumber ? `Matrícula: ${s.registrationNumber}` : 'Sem matrícula'}{' '}
                  {className ? `· Turma: ${className}` : ''}
                </div>
              </Box>
            </Link>
          ))}
        </div>
      )}
    </Container.Flex>
  )
}
