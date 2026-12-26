import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { generateExamPdf } from '@@/domains/assessment/application/generate-exam-pdf-use-case'
import { getUser } from '@@/domains/shared/authorization/access-policy'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  const u = getUser(user)
  if (!u || (u.role !== 'administrator' && u.role !== 'teacher')) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  const url = new URL(req.url)
  const version = url.searchParams.get('version') || undefined
  const seedParam = url.searchParams.get('seed')
  const seed = seedParam ? Number(seedParam) : undefined

  try {
    const { bytes, filename } = await generateExamPdf({
      payload,
      examId: id,
      user,
      answerKey: false,
      versionLabel: version,
      shuffleSeed: Number.isFinite(seed) ? seed : undefined,
    })
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    })
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || 'Erro ao gerar PDF da prova.' },
      { status: e?.status === 403 ? 403 : 400 },
    )
  }
}
