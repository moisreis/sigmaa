import { APIError, type Payload, type PayloadRequest } from 'payload'
import { relId } from './access'

export function toDateOnly(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const s = String(value)
  return s.includes('T') ? s.slice(0, 10) : s.slice(0, 10)
}

export async function getActiveEnrollment(args: {
  payload: Payload
  studentId: string
  req?: PayloadRequest
}) {
  const { payload, studentId, req } = args
  const res = await payload.find({
    collection: 'enrollments',
    where: {
      and: [{ student: { equals: studentId } }, { status: { equals: 'enrolled' } }],
    },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return res.docs[0] ?? null
}

export async function resolveCurrentSchoolClassId(args: {
  payload: Payload
  studentId: string
  req?: PayloadRequest
  fallbackSchoolClass?: unknown
}) {
  const active = await getActiveEnrollment({ payload: args.payload, studentId: args.studentId, req: args.req })
  const fromEnrollment = relId(active?.schoolClass)
  if (fromEnrollment) return fromEnrollment
  return relId(args.fallbackSchoolClass)
}

export async function assertPeriodOpenForDate(args: {
  payload: Payload
  date: string | Date
  req?: PayloadRequest
  message?: string
}) {
  const { payload, date, req } = args
  const day = toDateOnly(date)
  const res = await payload.find({
    collection: 'academic-periods',
    where: {
      and: [
        { status: { equals: 'closed' } },
        { startDate: { less_than_equal: day } },
        { endDate: { greater_than_equal: day } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const closed = res.docs[0]
  if (closed) {
    throw new APIError(args.message || `O período letivo "${closed.name}" está encerrado. Lançamentos não são permitidos.`, 400)
  }
}
