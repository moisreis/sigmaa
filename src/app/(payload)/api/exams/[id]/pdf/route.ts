import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { buildExamPdf } from '@/../lib/pdf/examDocument'
import { getUser } from '@/../lib/access'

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
  const { bytes, filename } = await buildExamPdf(payload, id, { answerKey: false, versionLabel: version, shuffleSeed: Number.isFinite(seed) ? seed : undefined })
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
    },
  })
}
