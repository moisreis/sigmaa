import 'server-only'
import { APIError, type Payload, type PayloadRequest } from 'payload'
import { toDateOnly } from '@@/domains/shared/kernel/date-only'
import { findClosedPeriodForDate } from '../infrastructure/academic-period-repository'

/**
 * @summary
 * Blocks academic launches when the date falls inside a closed academic period.
 *
 * @param args - Payload instance, target date, optional request and custom message.
 * @throws {APIError} When a closed period covers the date.
 *
 * @example
 * ```ts
 * await assertPeriodOpenForDate({ payload, date: new Date() })
 * ```
 */
export async function assertPeriodOpenForDate(args: {
  payload: Payload
  date: string | Date
  req?: PayloadRequest
  message?: string
}) {
  const day = toDateOnly(args.date)
  const closed = await findClosedPeriodForDate({ payload: args.payload, day, req: args.req })
  if (closed) {
    throw new APIError(
      args.message ||
        `O período letivo "${closed.name}" está encerrado. Lançamentos não são permitidos.`,
      400,
    )
  }
}
