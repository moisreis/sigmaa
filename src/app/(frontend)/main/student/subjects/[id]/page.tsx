import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import StatCard from '@@/components/modules/stat-card'
import ListCard from '@@/components/modules/list-card'
import Button from '@@/components/modules/button'
import { BookEditFreeIcons, CalendarCheck } from '@hugeicons/core-free-icons'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import { getStudentSubjectSummaries } from '@@/domains/diary/application/get-student-subject-summaries-use-case'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Disciplina',
}

type PageProps = {
  params: Promise<{ id: string }>
}

function formatDate(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('pt-BR')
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

function formatNum(value: number | null, suffix = '') {
  if (value === null) return '—'
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${suffix}`
}

export default async function SubjectDetailPage({ params }: PageProps) {
  const { id } = await params
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })
  const { subjects } = await getStudentSubjectSummaries(payload, String(user.id))
  const subject = subjects.find((s) => s.subjectId === id)
  if (!subject) notFound()

  return (
    <Container.Flex
      variant="col"
      style={{
        gap: 'var(--s-spacing-6)',
        padding: 'var(--s-spacing-2) var(--s-spacing-6)',
      }}
    >
      <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-2)' }}>
        <Heading as="h1" size="h3" font="display" weight="medium" label={subject.subjectName} />
        <Heading
          as="p"
          size="body"
          tone="muted"
          font="body"
          weight="regular"
          label={`Professor(a): ${subject.teacherName}`}
        />
      </Container.Flex>

      <Container.Flex variant="row" style={{ gap: 'var(--s-spacing-4)', flexWrap: 'wrap' }}>
        <div style={{ width: 'min(100%, 320px)' }}>
          <StatCard
            label="Média na disciplina"
            value={formatNum(subject.average)}
            tone="accent"
            icon={<Button.Icon icon={BookEditFreeIcons} />}
          />
        </div>
        <div style={{ width: 'min(100%, 320px)' }}>
          <StatCard
            label="Frequência na disciplina"
            value={formatNum(subject.attendancePercentage, '%')}
            hint={`${subject.absences} falta(s) em ${subject.lessons} aula(s)`}
            tone="secondary"
            icon={<Button.Icon icon={CalendarCheck} />}
          />
        </div>
      </Container.Flex>

      {subject.alerts.length > 0 && (
        <ListCard title="Alertas confirmados" emptyLabel="Nenhum alerta confirmado.">
          {subject.alerts.map((a) => (
            <ListCard.Item
              key={a.id}
              leading={<ListCard.Badge highlight>{a.criterion === 'average' ? 'Média' : 'Faltas'}</ListCard.Badge>}
              title={a.criterion === 'average' ? 'Média abaixo do limite' : 'Frequência abaixo do limite'}
              description={
                a.justification
                  ? `Valor observado: ${a.observed.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}${a.criterion === 'absence' ? '%' : ''} · ${a.justification}`
                  : `Valor observado: ${a.observed.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}${a.criterion === 'absence' ? '%' : ''}`
              }
            />
          ))}
        </ListCard>
      )}

      <ListCard title="Notas" icon={<Button.Icon icon={BookEditFreeIcons} />} emptyLabel="Nenhuma nota lançada.">
        {subject.grades.map((g) => {
          const date = formatDateParts(g.appliedOn)
          return (
            <ListCard.Item
              key={g.id}
              leading={<ListCard.Date day={date.day} month={date.month} />}
              title={g.title}
              description={formatDate(g.appliedOn)}
              trailing={<ListCard.Badge highlight>{`${g.score.toLocaleString('pt-BR')} / ${g.maxScore.toLocaleString('pt-BR')}`}</ListCard.Badge>}
            />
          )
        })}
      </ListCard>
    </Container.Flex>
  )
}
