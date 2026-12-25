import 'server-only'
import type { Payload } from 'payload'
import { computeRaceSummary, type RaceAggregate } from '../domain/risk-panel-aggregates'
import { findStudentsForAggregate } from '../infrastructure/risk-evidence-repository'

/**
 * @summary
 * Produces non-identifying race/color aggregates for institutional coordination.
 *
 * Only `administrator` callers may invoke this use case.
 *
 * @param args - Payload instance, role and visible risk alerts.
 * @returns Aggregated rows, or an empty list for non-admin roles.
 *
 * @example
 * ```ts
 * const raceSummary = await getAggregateRaceSummary({ payload, role, alerts })
 * ```
 */
export async function getAggregateRaceSummary(args: {
  payload: Payload
  role?: string | null
  alerts: Array<Record<string, any>>
}): Promise<RaceAggregate[]> {
  if (args.role !== 'administrator') return []

  const students = await findStudentsForAggregate({ payload: args.payload })
  return computeRaceSummary({ students, alerts: args.alerts })
}
