import { notFound, redirect } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import Container from '@@/components/sections/container'
import Heading from '@@/components/modules/heading'
import StatCard from '@@/components/modules/stat-card'
import ListCard from '@@/components/modules/list-card'
import Button from '@@/components/modules/button'
import { BookEditFreeIcons, CalendarCheck } from '@hugeicons/core-free-icons'
import { getStudentSubjectSummaries } from '@@/domains/diary/application/get-student-subject-summaries-use-case'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import type { User } from '@@/payload-types'

type PageProps = { params: Promise<{ id: string }> }

function fmtNum(value: number | null, suffix = '') {
  if (value === null) return '—'
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${suffix}`
}

function formatDateParts(value?: string | null) {
  if (!value) return { day: '--', month: '---' }
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return { day: '--', month: '---' }
  return {
    day: d.toLocaleDateString('pt-BR', { day: '2-digit' }),
    month: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
  }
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
      <Container.Flex variant="col" style={{ gap: 4, paddingLeft: 'var(--s-spacing-2)' }}>
        <Heading as="h1" size="h3" font="display" weight="medium" label={student.name} />
        <p style={{ color: 'var(--s-color-text-muted)' }}>Notas e frequência por disciplina</p>
      </Container.Flex>

      {subjects.length === 0 ? (
        <p style={{ color: 'var(--s-color-text-muted)', paddingLeft: 'var(--s-spacing-2)' }}>
          Nenhum registro encontrado para este aluno.
        </p>
      ) : (
        <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-6)', width: '100%' }}>
          {subjects.map((s) => (
            <Container.Flex key={s.assignmentId} variant="col" style={{ gap: 'var(--s-spacing-3)', width: '100%' }}>
              <Heading as="h2" size="h4" font="display" weight="medium" label={s.subjectName} style={{ paddingLeft: 'var(--s-spacing-2)' }} />
              <p style={{ color: 'var(--s-color-text-muted)', paddingLeft: 'var(--s-spacing-2)', marginTop: -8 }}>
                {s.teacherName}
              </p>
              <Container.Flex variant="row" style={{ gap: 'var(--s-spacing-4)', flexWrap: 'wrap' }}>
                <div style={{ width: 'min(100%, 280px)' }}>
                  <StatCard label="Média" value={fmtNum(s.average)} tone="accent" icon={<Button.Icon icon={BookEditFreeIcons} />} />
                </div>
                <div style={{ width: 'min(100%, 280px)' }}>
                  <StatCard
                    label="Frequência"
                    value={fmtNum(s.attendancePercentage, '%')}
                    hint={`${s.absences} falta(s) em ${s.lessons} aula(s)`}
                    tone="secondary"
                    icon={<Button.Icon icon={CalendarCheck} />}
                  />
                </div>
              </Container.Flex>

              {s.alerts.length > 0 && (
                <ListCard title="Alertas confirmados" emptyLabel="Nenhum alerta confirmado.">
                  {s.alerts.map((a) => (
                    <ListCard.Item
                      key={a.id}
                      leading={<ListCard.Badge highlight>{a.criterion === 'average' ? 'Média' : 'Faltas'}</ListCard.Badge>}
                      title={a.criterion === 'average' ? 'Média abaixo do limite' : 'Frequência abaixo do limite'}
                      description={`Valor observado: ${a.observed.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}${a.criterion === 'absence' ? '%' : ''}${a.justification ? ` · ${a.justification}` : ''}`}
                    />
                  ))}
                </ListCard>
              )}

              <ListCard title="Notas" icon={<Button.Icon icon={BookEditFreeIcons} />} emptyLabel="Nenhuma nota lançada.">
                {s.grades.slice(0, 6).map((g) => {
                  const date = formatDateParts(g.appliedOn)
                  return (
                    <ListCard.Item
                      key={g.id}
                      leading={<ListCard.Date day={date.day} month={date.month} />}
                      title={g.title}
                      trailing={<ListCard.Badge highlight>{`${g.score.toLocaleString('pt-BR')} / ${g.maxScore.toLocaleString('pt-BR')}`}</ListCard.Badge>}
                    />
                  )
                })}
              </ListCard>
            </Container.Flex>
          ))}
        </Container.Flex>
      )}
    </Container.Flex>
  )
}
