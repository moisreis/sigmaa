'use client'

import React, { useEffect, useState } from 'react'

type ClassRow = {
  classId: string
  className: string
  total: number
  open: number
  confirmed: number
  dismissed: number
  average: number
  absence: number
  subjects: string[]
}

type AlertRow = {
  id: string
  status: string
  criterion: string
  observed: number
  studentName: string
  className: string
  subjectName: string
  updatedAt?: string
}

export default function RiskDashboard() {
  const [data, setData] = useState<{ classes: ClassRow[]; recentAlerts: AlertRow[]; raceSummary: any[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/risk-panel', { credentials: 'include' })
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j?.error || 'Erro ao carregar painel')
        setData(j)
      })
      .catch((e) => setError(e.message || 'Erro'))
  }, [])

  if (error) return <div style={{ padding: 16, color: '#b42318' }}>{error}</div>
  if (!data) return <div style={{ padding: 16 }}>Carregando painel de risco...</div>

  return (
    <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
      <div style={{ padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
        <h3 style={{ marginTop: 0 }}>Painel de alertas por turma</h3>
        {data.classes.length === 0 ? <p>Nenhum alerta encontrado.</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr>
                  {['Turma','Total','Abertos','Confirmados','Descartados','Média','Faltas','Disciplinas'].map(h => (
                    <th key={h} style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.classes.map((c) => (
                  <tr key={c.classId}>
                    <td style={{ padding: 8, borderBottom: '1px solid #f0f0f0' }}>{c.className}</td>
                    <td style={{ padding: 8 }}>{c.total}</td>
                    <td style={{ padding: 8 }}>{c.open}</td>
                    <td style={{ padding: 8 }}>{c.confirmed}</td>
                    <td style={{ padding: 8 }}>{c.dismissed}</td>
                    <td style={{ padding: 8 }}>{c.average}</td>
                    <td style={{ padding: 8 }}>{c.absence}</td>
                    <td style={{ padding: 8 }}>{c.subjects.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
        <h3 style={{ marginTop: 0 }}>Alertas recentes (critério e valor observado)</h3>
        {data.recentAlerts.length === 0 ? <p>Nenhum alerta.</p> : (
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {data.recentAlerts.map((a) => (
              <li key={a.id} style={{ marginBottom: 6 }}>
                <strong>{a.studentName}</strong> — {a.className} / {a.subjectName} — {a.criterion === 'average' ? 'Média' : 'Faltas'}: {a.observed}
                {' '}(<em>{a.status}</em>)
              </li>
            ))}
          </ul>
        )}
        <p style={{ marginBottom: 0, color: '#666', fontSize: 12 }}>Para confirmar/descartar, abra o registro em Alertas de risco e informe justificativa.</p>
      </div>

      {data.raceSummary?.length > 0 && (
        <div style={{ padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <h3 style={{ marginTop: 0 }}>Indicadores agregados por raça/cor (sem identificação individual)</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr>
                {['Raça/cor','Alunos','Com alerta aberto/confirmado','% em risco'].map(h=>(
                  <th key={h} style={{ textAlign:'left', borderBottom:'1px solid #ddd', padding:8 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.raceSummary.map((r: any) => (
                  <tr key={r.raceColor}>
                    <td style={{ padding: 8, borderBottom: '1px solid #f0f0f0' }}>{r.raceColor}</td>
                    <td style={{ padding: 8 }}>{r.students}</td>
                    <td style={{ padding: 8 }}>{r.withOpenOrConfirmedAlert}</td>
                    <td style={{ padding: 8 }}>{r.percentAtRisk}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginBottom: 0, color: '#666', fontSize: 12 }}>Uso restrito à coordenação. Não usar estes dados como critério de alerta individual.</p>
        </div>
      )}
    </div>
  )
}
