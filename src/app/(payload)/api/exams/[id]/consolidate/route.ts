import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getUser } from '@@/domains/shared/authorization/access-policy'
import { consolidateExamGrade } from '@@/domains/assessment/application/consolidate-exam-grade-use-case'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  const u = getUser(user)
  if (!u || (u.role !== 'administrator' && u.role !== 'teacher')) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const studentId = String(body?.studentId || '')
  const essayScore = body?.essayScore === '' || body?.essayScore == null ? undefined : Number(body.essayScore)
  if (!studentId) return NextResponse.json({ error: 'studentId é obrigatório.' }, { status: 400 })

  try {
    const result = await consolidateExamGrade({
      payload,
      user,
      examId: id,
      studentId,
      objectiveAnswers: Array.isArray(body?.objectiveAnswers) ? body.objectiveAnswers : [],
      essayScore,
      finalScore: body?.finalScore == null ? undefined : Number(body.finalScore),
      confirmed: body?.confirmed === true,
    })
    return NextResponse.json({
      ok: true,
      message: 'Nota consolidada no diário com sucesso.',
      gradeId: (result.grade as any)?.id,
      result: result.result,
    })
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || 'Erro ao consolidar nota.' },
      { status: e?.status === 403 ? 403 : 400 },
    )
  }
}
