import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { issueReportCard } from '@@/domains/documents/application/issue-report-card-use-case'

export async function GET(req: Request, { params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  const periodId = new URL(req.url).searchParams.get('periodId') || undefined

  try {
    const { bytes, filename } = await issueReportCard({ payload, user, studentId, periodId })
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    })
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || 'Não autorizado.' },
      { status: e?.status === 401 ? 401 : 400 },
    )
  }
}
