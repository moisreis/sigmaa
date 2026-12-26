import { notFound, redirect } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import Heading from '@@/components/modules/heading'
import { getStudentSubjectSummaries } from '@@/domains/diary/application/get-student-subject-summaries-use-case'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import type { User } from '@@/payload-types'

type PageProps = { params: Promise<{ id: string }> }

function fmtNum(value: number | null, suffix = '') {
  if (value === null) return '—'
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${suffix}`
}

export default async function GuardianStudentPage({ params }: PageProps) {
  const { id } = await params
  const user = await requirePortalUser()
  if (user.role !== 'guardian') redirect('/main/student')

  const payload = await getPayload({ config: configPromise })
  const student = (await payload.findByID({
    collection: 'users',
    id,
    depth: 1,
    overrideAccess: true,
  }).catch(() => null)) as User | null

  if (!student || student.role !== 'student') notFound()

  const guardianIds = Array.isArray(student.guardians)
    ? student.guardians.map((g) => relId(g)).filter(Boolean)
    : []
  if (!guardianIds.includes(String(user.id))) notFound()

  const { subjects } = await getStudentSubjectSummaries(payload, String(student.id))

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-4)' }}>
      <Container.Flex variant="col" style={{ gap: 4 }}>
        <Heading as="h1" size="h3" font="display" weight="medium" label={student.name} />
        <p style={{ color: 'var(--s-color-text-muted)' }}>Notas e frequência por disciplina</p>
      </Container.Flex>

      {subjects.length === 0 ? (
        <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhum registro encontrado para este aluno.</p>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {subjects.map((s) => (
            <Box key={s.assignmentId} padding={16}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong>{s.subjectName}</strong>
                  <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>{s.teacherName}</div>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <span><strong>Média:</strong> {fmtNum(s.average)}</span>
                  <span><strong>Frequência:</strong> {fmtNum(s.attendancePercentage, '%')}</span>
                  <span style={{ color: 'var(--s-color-text-muted)' }}>{s.absences}/{s.lessons} faltas/aulas</span>
                </div>
              </div>
              {s.alerts.length > 0 && (
                <div style={{ marginTop: 10, padding: 10, background: '#fff8f1', borderRadius: 8, fontSize: 13 }}>
                  <strong>Alertas confirmados:</strong>{' '}
                  {s.alerts.map((a) => `${a.criterion === 'average' ? 'Média' : 'Faltas'} (${a.observed.toLocaleString('pt-BR')}${a.criterion === 'absence' ? '%' : ''})`).join(' · ')}
                </div>
              )}
              {s.grades.length > 0 && (
                <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
                  {s.grades.slice(0, 6).map((g) => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span>{g.title}</span>
                      <span>{g.score.toLocaleString('pt-BR')} / {g.maxScore.toLocaleString('pt-BR')}</span>
                    </div>
                  ))}
                </div>
              )}
            </Box>
          ))}
        </div>
      )}
    </Container.Flex>
  )
}
