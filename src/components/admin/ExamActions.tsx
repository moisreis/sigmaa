'use client'

import React, { useMemo, useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'

export default function ExamActions() {
  const { id } = useDocumentInfo()
  const examId = useMemo(() => (id ? String(id) : ''), [id])
  const [studentId, setStudentId] = useState('')
  const [essayScore, setEssayScore] = useState('0')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!examId) return <div style={{ padding: 16 }}>Salve a prova para habilitar as ações.</div>

  const open = (path: string) => window.open(path, '_blank', 'noopener,noreferrer')

  const consolidate = async () => {
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch(`/api/exams/${examId}/consolidate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ studentId, essayScore: Number(essayScore || 0), confirmed: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Falha ao consolidar nota.')
      setResult(data)
    } catch (e: any) {
      setError(e?.message || 'Erro ao consolidar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12, padding: 16, border: '1px solid #ddd', borderRadius: 8, marginTop: 16 }}>
      <strong>Ações da prova (PDF / correção)</strong>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => open(`/api/exams/${examId}/pdf`)}>Gerar PDF da prova</button>
        <button type="button" onClick={() => open(`/api/exams/${examId}/answer-key`)}>Gerar gabarito</button>
        <button type="button" onClick={() => open(`/api/exams/${examId}/pdf?version=A&seed=101`)}>Versão A (embaralhada)</button>
        <button type="button" onClick={() => open(`/api/exams/${examId}/pdf?version=B&seed=202`)}>Versão B (embaralhada)</button>
      </div>

      <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
        <label>
          ID do aluno (para consolidar no diário)
          <input value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="ID do aluno" style={{ width: '100%' }} />
        </label>
        <label>
          Nota discursiva manual
          <input type="number" step="0.1" value={essayScore} onChange={(e) => setEssayScore(e.target.value)} style={{ width: '100%' }} />
        </label>
        <button type="button" onClick={consolidate} disabled={loading || !studentId}>
          {loading ? 'Consolidando...' : 'Consolidar nota no diário (confirmação)'}
        </button>
        <small>Calcula objetivas automaticamente pelo gabarito marcado nas questões e soma a nota discursiva manual.</small>
      </div>

      {error && <div style={{ color: '#b42318' }}>{error}</div>}
      {result && (
        <pre style={{ whiteSpace: 'pre-wrap', background: '#f8f8f8', padding: 12, borderRadius: 6 }}>
{JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  )
}
