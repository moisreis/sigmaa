import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import { getStudentSubjectSummaries } from '@@/domains/diary/application/get-student-subject-summaries-use-case'

type PageProps = {
  params: Promise<{ id: string }>
}

function formatDate(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('pt-BR')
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
        <Box padding={16} style={{ minWidth: 220 }}>
          <Heading as="p" size="body" tone="muted" font="body" weight="regular" label="Média na disciplina" />
          <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{formatNum(subject.average)}</p>
        </Box>
        <Box padding={16} style={{ minWidth: 220 }}>
          <Heading as="p" size="body" tone="muted" font="body" weight="regular" label="Frequência na disciplina" />
          <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{formatNum(subject.attendancePercentage, '%')}</p>
          <p style={{ color: 'var(--s-color-text-muted)' }}>{subject.absences} falta(s) em {subject.lessons} aula(s)</p>
        </Box>
      </Container.Flex>

      {subject.alerts.length > 0 && (
        <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-3)' }}>
          <Heading as="h2" size="h4" font="display" weight="medium" label="Alertas confirmados" />
          <div style={{ display: 'grid', gap: 8 }}>
            {subject.alerts.map((a) => (
              <Box key={a.id} padding={12}>
                <strong>{a.criterion === 'average' ? 'Média abaixo do limite' : 'Frequência abaixo do limite'}</strong>
                <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>
                  Valor observado: {a.observed.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}{a.criterion === 'absence' ? '%' : ''}
                </div>
                {a.justification && <div style={{ marginTop: 6, fontSize: 13 }}>Justificativa: {a.justification}</div>}
              </Box>
            ))}
          </div>
        </Container.Flex>
      )}

      <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-3)' }}>
        <Heading as="h2" size="h4" font="display" weight="medium" label="Notas" />
        {subject.grades.length === 0 ? (
          <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhuma nota lançada.</p>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {subject.grades.map((g) => (
              <Box key={g.id} padding={12} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <strong>{g.title}</strong>
                  <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>{formatDate(g.appliedOn)}</div>
                </div>
                <div style={{ fontWeight: 600 }}>{g.score.toLocaleString('pt-BR')} / {g.maxScore.toLocaleString('pt-BR')}</div>
              </Box>
            ))}
          </div>
        )}
      </Container.Flex>
    </Container.Flex>
  )
}
