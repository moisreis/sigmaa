import 'server-only'
import type { Payload, PayloadRequest } from 'payload'
import type { RiskCriterion } from '../domain/risk-policy'

/**
 * @summary
 * Finds the existing risk alert for a student/assignment/criterion pair.
 *
 * @param args - Payload request, IDs and criterion.
 * @returns The alert document, or null.
 *
 * @example
 * ```ts
 * const alert = await findRiskAlert({ req, studentId, teachingAssignmentId, criterion: 'average' })
 * ```
 */
export async function findRiskAlert(args: {
  req: PayloadRequest
  studentId: string
  teachingAssignmentId: string
  criterion: RiskCriterion
}) {
  const { req, studentId, teachingAssignmentId, criterion } = args
  const { docs } = await req.payload.find({
    collection: 'risk-alerts',
    where: {
      and: [
        { student: { equals: studentId } },
        { teachingAssignment: { equals: teachingAssignmentId } },
        { criterion: { equals: criterion } },
      ],
    },
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  })
  return docs[0] ?? null
}

/**
 * @summary
 * Creates a new open risk alert.
 *
 * @param args - Payload request, IDs, criterion and observed value.
 *
 * @example
 * ```ts
 * await createRiskAlert({ req, studentId, teachingAssignmentId, criterion, observed: 4.5 })
 * ```
 */
export async function createRiskAlert(args: {
  req: PayloadRequest
  studentId: string
  teachingAssignmentId: string
  criterion: RiskCriterion
  observed: number
}) {
  const { req, studentId, teachingAssignmentId, criterion, observed } = args
  await req.payload.create({
    collection: 'risk-alerts',
    data: {
      student: studentId,
      teachingAssignment: teachingAssignmentId,
      criterion,
      observed,
      status: 'open',
    },
    overrideAccess: true,
    req,
  })
}

/**
 * @summary
 * Updates the observed value of an open risk alert.
 *
 * @param args - Payload request, alert ID and observed value.
 *
 * @example
 * ```ts
 * await updateRiskAlertObserved({ req, id: 3, observed: 5.2 })
 * ```
 */
export async function updateRiskAlertObserved(args: {
  req: PayloadRequest
  id: number | string
  observed: number
}) {
  const { req, id, observed } = args
  await req.payload.update({
    collection: 'risk-alerts',
    id,
    data: { observed },
    overrideAccess: true,
    req,
  })
}

/**
 * @summary
 * Deletes an open risk alert that no longer represents a risk.
 *
 * @param args - Payload request and alert ID.
 *
 * @example
 * ```ts
 * await deleteRiskAlert({ req, id: 3 })
 * ```
 */
export async function deleteRiskAlert(args: { req: PayloadRequest; id: number | string }) {
  await args.req.payload.delete({
    collection: 'risk-alerts',
    id: args.id,
    overrideAccess: true,
    req: args.req,
  })
}

/**
 * @summary
 * Finds risk alerts visible to the authenticated user via access policies.
 *
 * @param args - Payload instance, authenticated user and optional request.
 * @returns Visible alert documents.
 *
 * @example
 * ```ts
 * const alerts = await findVisibleRiskAlerts({ payload, user })
 * ```
 */
export async function findVisibleRiskAlerts(args: {
  payload: Payload
  user: any
}) {
  const { docs } = await args.payload.find({
    collection: 'risk-alerts',
    depth: 2,
    limit: 500,
    sort: '-updatedAt',
    overrideAccess: false,
    user: args.user,
  })
  return docs as Array<Record<string, any>>
}

/**
 * @summary
 * Finds teaching assignments visible to the authenticated user.
 *
 * @param args - Payload instance and authenticated user.
 * @returns Visible assignment documents.
 *
 * @example
 * ```ts
 * const assignments = await findVisibleAssignments({ payload, user })
 * ```
 */
export async function findVisibleAssignments(args: { payload: Payload; user: any }) {
  const { docs } = await args.payload.find({
    collection: 'teaching-assignments',
    depth: 1,
    limit: 500,
    sort: 'schoolClass',
    overrideAccess: false,
    user: args.user,
  })
  return docs as Array<Record<string, any>>
}
