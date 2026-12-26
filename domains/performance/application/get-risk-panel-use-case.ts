import type { Payload } from 'payload'
import { getUser } from '@@/domains/shared/authorization/access-policy'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings-use-case'
import {
  aggregateAlertsByClass,
  computeAssignmentPerformance,
  mapRecentAlerts,
  type AssignmentPerformanceSummary,
  type ClassAlertSummary,
  type RaceAggregate,
  type RecentAlertSummary,
} from '../domain/risk-panel-aggregates-domain'
import {
  findVisibleAssignments,
  findVisibleRiskAlerts,
} from '../infrastructure/risk-alert-repository'
import {
  findAssignmentAttendanceForPanel,
  findAssignmentGradesForPanel,
} from '../infrastructure/risk-evidence-repository'
import { getAggregateRaceSummary } from './get-aggregate-race-summary-use-case'

export type RiskPanelData = {
  limits: {
    minAverage: number
    maxAbsence: number
    averageRule: string
  }
  classes: ClassAlertSummary[]
  recentAlerts: RecentAlertSummary[]
  performance: AssignmentPerformanceSummary[]
  raceSummary: RaceAggregate[]
}

/**
 * @summary
 * Builds the risk dashboard read model scoped to the authenticated user.
 *
 * @param args - Payload instance and raw authenticated user.
 * @returns Aggregated panel data.
 *
 * @example
 * ```ts
 * const panel = await getRiskPanel({ payload, user })
 * ```
 */
export async function getRiskPanel(args: {
  payload: Payload
  user: unknown
}): Promise<RiskPanelData> {
  const { payload, user } = args
  const u = getUser(user)
  if (!u || (u.role !== 'administrator' && u.role !== 'teacher')) {
    throw new Error('Não autorizado.')
  }

  const settings = await getAcademicSettings(payload)
  const [alerts, assignments] = await Promise.all([
    findVisibleRiskAlerts({ payload, user }),
    findVisibleAssignments({ payload, user }),
  ])

  const performance: AssignmentPerformanceSummary[] = []
  for (const a of assignments) {
    const assignmentId = String(a.id)
    const [grades, attendance] = await Promise.all([
      findAssignmentGradesForPanel({ payload, assignmentId }),
      findAssignmentAttendanceForPanel({ payload, assignmentId }),
    ])
    performance.push(
      computeAssignmentPerformance({
        assignment: a,
        grades,
        attendance,
        settings,
      }),
    )
  }

  const raceSummary = await getAggregateRaceSummary({ payload, role: u.role, alerts })

  return {
    limits: {
      minAverage: settings.minAverage,
      maxAbsence: settings.maxAbsence,
      averageRule: settings.averageCalculationRule,
    },
    classes: aggregateAlertsByClass(alerts),
    recentAlerts: mapRecentAlerts(alerts),
    performance,
    raceSummary,
  }
}
