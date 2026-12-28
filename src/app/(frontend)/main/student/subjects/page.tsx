import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Disciplinas',
}
import { ArrowUpRight } from '@hugeicons/core-free-icons'
import Heading from '@@/components/modules/heading'
import StatCard from '@@/components/modules/stat-card'
import { ChartBar } from '@@/components/modules/chart'
import Button from '@@/components/modules/button'
import Container from '@@/components/sections/container'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { getStudentSubjectSummaries } from '@@/domains/diary/application/get-student-subject-summaries-use-case'

function formatDateLabel(value?: string | null) {
  if (!value) return 'Avaliação'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Avaliação'
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

function formatAvg(value: number | null) {
  if (value === null) return '—'
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

function formatPct(value: number | null) {
  if (value === null) return '—'
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}

export default async function StudentSubjectsPage() {
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })
  const { subjects, periodEvolution } = await getStudentSubjectSummaries(payload, String(user.id))

  return (
    <>
      <Container.Flex
        style={{
          padding: '0',
          paddingLeft: 'var(--s-spacing-6)',
        }}
      >
        <Heading
          as="h1"
          size="h3"
          font="display"
          weight="medium"
          label="Minhas disciplinas"
        />
      </Container.Flex>

      {periodEvolution.some((p) => p.average !== null) && (
        <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-2)', paddingLeft: 'var(--s-spacing-6)' }}>
          <Heading as="h2" size="h4" font="display" weight="medium" label="Evolução por período" />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {periodEvolution.map((p) => (
              <div key={p.periodId} style={{ padding: 12, border: '1px solid var(--s-color-base-border)', borderRadius: 8, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: 'var(--s-color-text-muted)' }}>{p.periodName}</div>
                <div style={{ fontWeight: 600 }}>{p.average === null ? '—' : p.average.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</div>
              </div>
            ))}
          </div>
        </Container.Flex>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 'var(--s-spacing-6)',
          paddingLeft: 'var(--s-spacing-4)',
          paddingRight: 'var(--s-spacing-4)',
          width: '100%',
          alignItems: 'stretch',
        }}
      >
        {subjects.length === 0 ? (
          <p style={{ paddingLeft: 'var(--s-spacing-2)', color: 'var(--s-color-text-muted)', gridColumn: '1 / -1' }}>
            Nenhuma disciplina encontrada.
          </p>
        ) : (
          subjects.map((subject) => {
            const chartData = subject.grades
              .slice()
              .sort((a, b) => {
                const da = a.appliedOn ? new Date(a.appliedOn).getTime() : 0
                const db = b.appliedOn ? new Date(b.appliedOn).getTime() : 0
                return da - db
              })
              .slice(-6)
              .map((g) => ({ label: formatDateLabel(g.appliedOn), value: g.score }))

            return (
              <Link
                key={subject.assignmentId}
                href={`/main/student/subjects/${subject.subjectId}`}
                style={{ textDecoration: 'none', color: 'inherit', display: 'block', minWidth: 0, width: '100%', height: '100%' }}
              >
                <div style={{ minWidth: 0, width: '100%', height: '100%' }}>
                  <StatCard
                    label={subject.teacherName}
                    value={subject.subjectName}
                    tone="accent"
                    icon={<Button.Icon icon={ArrowUpRight} />}
                    chart={chartData.length > 0 ? <ChartBar data={chartData} showTooltip /> : undefined}
                  />
                </div>
              </Link>
            )
          })
        )}
      </div>
    </>
  )
}
