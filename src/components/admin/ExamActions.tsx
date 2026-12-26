'use client'

import React, { useMemo, useState } from 'react'
import {
  Banner,
  Button,
  Drawer,
  DrawerContentContainer,
  FieldDescription,
  Spinner,
  TextInput,
  toast,
  useDocumentInfo,
  useDrawerSlug,
  useModal,
} from '@payloadcms/ui'

type ConsolidateResponse = {
  error?: string
  gradeId?: string
  message?: string
  ok?: boolean
  result?: {
    objectiveCorrect?: number
    objectiveTotal?: number
    suggestedScore?: number
  }
}

export default function ExamActions() {
  const { id } = useDocumentInfo()
  const { openModal } = useModal()
  const drawerSlug = useDrawerSlug('exam-grade-consolidation')
  const examId = useMemo(() => (id ? String(id) : ''), [id])
  const [studentId, setStudentId] = useState('')
  const [essayScore, setEssayScore] = useState('0')
  const [result, setResult] = useState<ConsolidateResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
      const data = (await res.json()) as ConsolidateResponse
      if (!res.ok) throw new Error(data?.error || 'Falha ao consolidar nota.')
      setResult(data)
      toast.success(data.message || 'Nota consolidada no diário com sucesso.')
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Erro ao consolidar.'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        el="anchor"
        url={`/api/exams/${examId}/pdf`}
        newTab
        buttonStyle="secondary"
        size="small"
        margin={false}
        disabled={!examId}
      >
        PDF da prova
      </Button>
      <Button
        el="anchor"
        url={`/api/exams/${examId}/answer-key`}
        newTab
        buttonStyle="secondary"
        size="small"
        margin={false}
        disabled={!examId}
      >
        Gabarito
      </Button>
      <Button
        el="anchor"
        url={`/api/exams/${examId}/pdf?version=A&seed=101`}
        newTab
        buttonStyle="secondary"
        size="small"
        margin={false}
        disabled={!examId}
      >
        Versão A
      </Button>
      <Button
        el="anchor"
        url={`/api/exams/${examId}/pdf?version=B&seed=202`}
        newTab
        buttonStyle="secondary"
        size="small"
        margin={false}
        disabled={!examId}
      >
        Versão B
      </Button>
      <Button
        buttonStyle="secondary"
        size="small"
        margin={false}
        disabled={!examId}
        onClick={() => openModal(drawerSlug)}
      >
        Consolidar nota
      </Button>

      <Drawer slug={drawerSlug} title="Consolidar nota no diário">
        <DrawerContentContainer>
          <div className="render-fields">
            <TextInput
              label="ID do aluno para consolidar no diário"
              path="studentId"
              placeholder="ID do aluno"
              value={studentId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStudentId(e.target.value)}
            />
            <TextInput
              label="Nota discursiva manual"
              path="essayScore"
              value={essayScore}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEssayScore(e.target.value)}
              description="Calcula as questões objetivas automaticamente pelo gabarito marcado nas questões e soma a nota discursiva manual."
            />
          </div>

          <Button buttonStyle="primary" size="small" onClick={consolidate} disabled={loading || !studentId}>
            {loading ? <Spinner loadingText="Consolidando..." size="sm" /> : 'Confirmar e consolidar nota no diário'}
          </Button>

          {error && <Banner type="error">{error}</Banner>}
          {result && (
            <Banner type="success">
              {result.message || 'Nota consolidada no diário com sucesso.'}
              {result.result && (
                <FieldDescription
                  path="consolidation-result"
                  description={`Questões objetivas corretas: ${result.result.objectiveCorrect ?? 0} de ${result.result.objectiveTotal ?? 0}. Nota sugerida: ${result.result.suggestedScore ?? 0}.`}
                />
              )}
            </Banner>
          )}
        </DrawerContentContainer>
      </Drawer>
    </>
  )
}
