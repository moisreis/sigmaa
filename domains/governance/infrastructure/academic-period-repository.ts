import 'server-only'
import type { Payload, PayloadRequest } from 'payload'
import type { AcademicPeriodLike } from '../domain/academic-period'

/**
 * @summary
 * Finds a closed academic period covering the given date.
 *
 * @param args - Payload instance, date-only string and optional request.
 * @returns The closed period document, or null.
 *
 * @example
 * ```ts
 * const period = await findClosedPeriodForDate({ payload, day: '2026-06-15' })
 * ```
 */
export async function findClosedPeriodForDate(args: {
  payload: Payload
  day: string
  req?: PayloadRequest
}) {
  const { payload, day, req } = args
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
  return res.docs[0] ?? null
}

/**
 * @summary
 * Lists academic periods ordered by start date.
 *
 * @param args - Initialized Payload instance.
 * @returns Academic period documents.
 *
 * @example
 * ```ts
 * const periods = await findAcademicPeriods({ payload })
 * ```
 */
export async function findAcademicPeriods(args: { payload: Payload }): Promise<AcademicPeriodLike[]> {
  const res = await args.payload.find({
    collection: 'academic-periods',
    sort: 'startDate',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  return res.docs as AcademicPeriodLike[]
}
