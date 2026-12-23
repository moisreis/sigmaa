import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getUser, relId } from '@/../lib/access'
import { buildReportCardPdf } from '@/../lib/pdf/academicDocuments'

async function canAccessStudent(payload: Awaited<ReturnType<typeof getPayload>>, user: any, studentId: string) {
  const u = getUser(user)
  if (!u) return false
  if (u.role === 'administrator' || u.role === 'teacher') return true
  if (u.role === 'student') return String(u.id) === String(studentId)
  if (u.role === 'guardian') {
    const student = await payload.findByID({ collection: 'users', id: studentId, depth: 0, overrideAccess: true }).catch(() => null) as any
    const guardianIds = Array.isArray(student?.guardians) ? student.guardians.map((g: any) => relId(g)) : []
    return guardianIds.includes(String(u.id))
  }
  return false
}

export async function GET(req: Request, { params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  if (!(await canAccessStudent(payload, user, studentId))) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const url = new URL(req.url)
  const periodId = url.searchParams.get('periodId') || undefined
  const { bytes, filename } = await buildReportCardPdf(payload, studentId, periodId)
  return new NextResponse(Buffer.from(bytes), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${filename}"` },
  })
}
