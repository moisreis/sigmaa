import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { issueEnrollmentDeclaration } from '@@/domains/documents/application/issue-enrollment-declaration-use-case'

export async function GET(req: Request, { params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })

  try {
    const { bytes, filename } = await issueEnrollmentDeclaration({ payload, user, studentId })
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
