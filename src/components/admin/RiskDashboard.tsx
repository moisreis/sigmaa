'use client'

import React from 'react'
import { Banner, Pill, Spinner, Table, usePayloadAPI } from '@payloadcms/ui'
import type { Column } from 'payload'
import type { RiskPanelData } from '@@/domains/performance/application/get-risk-panel-use-case'
import type {
  ClassAlertSummary,
  RaceAggregate,
  RecentAlertSummary,
} from '@@/domains/performance/domain/risk-panel-aggregates-domain'

type PillStyle = NonNullable<React.ComponentProps<typeof Pill>['pillStyle']>

const statusStyle: Record<string, PillStyle> = {
  confirmed: 'success',
  dismissed: 'light-gray',
  open: 'warning',
}

function buildTable<T>(
  headings: string[],
  rows: T[],
  cells: (row: T) => React.ReactNode[],
): React.JSX.Element {
  const matrix = rows.map(cells)
  const columns: Column[] = headings.map((heading, index) => ({
    accessor: `col-${index}`,
    active: true,
    field: { name: `col-${index}`, type: 'text' },
    Heading: heading,
    renderedCells: matrix.map((row) => row[index]),
  }))
  return <Table appearance="condensed" columns={columns} data={rows as unknown as Record<string, unknown>[]} />
}

export default function RiskDashboard() {
  const [{ data, isError, isLoading }] = usePayloadAPI('/api/risk-panel')
  const panel = data as Partial<RiskPanelData> & { error?: string }
  const classes = Array.isArray(panel.classes) ? panel.classes : []
  const recentAlerts = Array.isArray(panel.recentAlerts) ? panel.recentAlerts : []
  const raceSummary = Array.isArray(panel.raceSummary) ? panel.raceSummary : []

  if (isLoading) return <Spinner loadingText="Carregando painel de risco..." />
  if (isError || panel.error) {
    return <Banner type="error">Erro ao carregar painel de risco.</Banner>
  }

  return (
    <>
      {classes.length > 0 &&
        buildTable<ClassAlertSummary>(
          ['Turma', 'Total', 'Abertos', 'Confirmados', 'Descartados', 'Média', 'Faltas', 'Disciplinas'],
          classes,
          (c) => [
            c.className,
            c.total,
            c.open,
            c.confirmed,
            c.dismissed,
            c.average,
            c.absence,
            c.subjects.join(', ') || '—',
          ],
        )}

      {recentAlerts.length > 0 &&
        buildTable<RecentAlertSummary>(
          ['Aluno', 'Turma', 'Disciplina', 'Critério', 'Valor observado', 'Situação'],
          recentAlerts,
          (a) => [
            a.studentName,
            a.className,
            a.subjectName,
            a.criterion === 'average' ? 'Média' : 'Faltas',
            a.observed,
            <Pill key={a.id} pillStyle={statusStyle[a.status] || 'light'}>
              {a.status}
            </Pill>,
          ],
        )}

      {raceSummary.length > 0 &&
        buildTable<RaceAggregate>(
          ['Raça/cor', 'Alunos', 'Com alerta aberto/confirmado', '% em risco'],
          raceSummary,
          (r) => [r.raceColor, r.students, r.withOpenOrConfirmedAlert, `${r.percentAtRisk}%`],
        )}
    </>
  )
}
