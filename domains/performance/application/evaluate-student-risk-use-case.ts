import type { PayloadRequest } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings-use-case'
import type { GradeLike } from '@@/domains/governance/domain/average-rule-domain'
import { evaluateRiskCriteria } from '../domain/risk-policy-domain'
import {
  createRiskAlert,
  deleteRiskAlert,
  findRiskAlert,
  updateRiskAlertObserved,
} from '../infrastructure/risk-alert-repository'
import {
  findStudentAssignmentAttendance,
  findStudentAssignmentGrades,
} from '../infrastructure/risk-evidence-repository'

/**
 * @summary
 * Re-evaluates risk alerts for a student in a teaching assignment.
 *
 * Reviewed alerts are never changed automatically.
 *
 * @param req - Payload request triggering the evaluation.
 * @param student - Student reference (ID or populated document).
 * @param teachingAssignment - Assignment reference (ID or populated document).
 *
 * @example
 * ```ts
 * await evaluateStudentRisk(req, doc.student, doc.teachingAssignment)
 * ```
 */
export async function evaluateStudentRisk(
  req: PayloadRequest,
  student: string | number | { id?: string | number } | null | undefined,
  teachingAssignment: string | number | { id?: string | number } | null | undefined,
) {
  const studentId = relId(student)
  const teachingAssignmentId = relId(teachingAssignment)
  if (!studentId || !teachingAssignmentId) return

  const settings = await getAcademicSettings(req.payload)

  const [grades, attendance] = await Promise.all([
    findStudentAssignmentGrades({ req, studentId, assignmentId: teachingAssignmentId }),
    findStudentAssignmentAttendance({ req, studentId, assignmentId: teachingAssignmentId }),
  ])

  const gradeInputs: GradeLike[] = grades
    .map((grade) => {
      const assessment = grade.assessment
      if (!assessment || typeof assessment !== 'object') return null
      const maxScore = typeof assessment.maxScore === 'number' ? assessment.maxScore : 0
      const weight = typeof assessment.weight === 'number' ? assessment.weight : 1
      const score = typeof grade.score === 'number' ? grade.score : Number(grade.score)
      if (Number.isNaN(score)) return null
      return { score, maxScore, weight }
    })
    .filter((v): v is GradeLike => Boolean(v))

  const results = evaluateRiskCriteria({
    grades: gradeInputs,
    attendance,
    thresholds: {
      minAverage: settings.minAverage,
      maxAbsence: settings.maxAbsence,
      averageRule: settings.averageCalculationRule,
    },
  })

  for (const { criterion, observed, atRisk } of results) {
    const alert = await findRiskAlert({ req, studentId, teachingAssignmentId, criterion })
    const value = Math.round(observed * 10) / 10

    if (!alert && atRisk) {
      await createRiskAlert({ req, studentId, teachingAssignmentId, criterion, observed: value })
    } else if (alert && alert.status === 'open') {
      // Alertas revisados não são alterados automaticamente.
      if (atRisk) {
        await updateRiskAlertObserved({ req, id: alert.id, observed: value })
      } else {
        await deleteRiskAlert({ req, id: alert.id })
      }
    }
  }
}
