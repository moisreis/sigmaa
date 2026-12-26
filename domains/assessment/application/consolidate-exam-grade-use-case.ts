import { APIError, type Payload } from 'payload'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import {
  gradeObjectiveExam,
  type ObjectiveAnswer,
} from '../domain/grade-objective-exam-domain'
import {
  findAssessment,
  findExamWithQuestions,
  findGradeForAssessmentAndStudent,
  saveGrade,
} from '../infrastructure/exam-repository'
import { assertExamAccess } from './assert-exam-access-use-case'

export type ConsolidateExamGradeArgs = {
  payload: Payload
  user: unknown
  examId: string
  studentId: string
  objectiveAnswers?: ObjectiveAnswer[]
  essayScore?: number
  finalScore?: number
  confirmed?: boolean
}

/**
 * @summary
 * Grades objective questions and consolidates the final score into the gradebook.
 *
 * Requires explicit confirmation and teacher ownership (or administrator role).
 *
 * @param args - Exam, student, answers, scores, actor and confirmation flag.
 * @returns Exam, assessment, grading breakdown and persisted grade.
 *
 * @example
 * ```ts
 * await consolidateExamGrade({ payload, user, examId, studentId, confirmed: true })
 * ```
 */
export async function consolidateExamGrade(args: ConsolidateExamGradeArgs) {
  if (args.confirmed !== true) {
    throw new APIError('Confirme explicitamente a consolidação da nota.', 400)
  }

  const { payload, examId, studentId } = args
  const exam = await findExamWithQuestions(payload, examId)
  await assertExamAccess({ payload, user: args.user, exam })

  const assessmentId = relId(exam.assessment)
  if (!assessmentId) throw new Error('A prova não está vinculada a uma avaliação.')

  const assessment = await findAssessment(payload, assessmentId)
  const result = gradeObjectiveExam(exam, args.objectiveAnswers || [])
  const essayScore = typeof args.essayScore === 'number' ? args.essayScore : 0
  const computed = Math.max(0, Math.min(result.totalPoints, result.objectiveEarned + essayScore))
  const finalScore = typeof args.finalScore === 'number' ? args.finalScore : computed

  const existing = await findGradeForAssessmentAndStudent(payload, assessmentId, studentId)
  const grade = await saveGrade(payload, {
    id: existing ? String(existing.id) : undefined,
    assessmentId,
    studentId,
    score: finalScore,
  })

  return {
    exam,
    assessment,
    result: { ...result, essayScore, computed, finalScore },
    grade,
  }
}
