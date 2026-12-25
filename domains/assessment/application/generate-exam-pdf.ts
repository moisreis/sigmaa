import 'server-only'
import type { Payload } from 'payload'
import type { ExamPdfOptions } from '../domain/exam-layout'
import { findExamWithQuestions, findInstitution } from '../infrastructure/exam-repository'
import { renderExamPdf } from '../infrastructure/pdf/exam-document'
import { assertExamAccess } from './assert-exam-access'

export type GenerateExamPdfArgs = ExamPdfOptions & {
  payload: Payload
  examId: string
  user: unknown
}

/**
 * @summary
 * Generates the exam PDF or answer key after validating staff ownership.
 *
 * @param args - Payload instance, exam ID, user and rendering options.
 * @returns PDF bytes and filename.
 *
 * @example
 * ```ts
 * const { bytes, filename } = await generateExamPdf({ payload, examId, user, answerKey: true })
 * ```
 */
export async function generateExamPdf(args: GenerateExamPdfArgs) {
  const exam = await findExamWithQuestions(args.payload, args.examId)
  await assertExamAccess({ payload: args.payload, user: args.user, exam })
  const institution = await findInstitution(args.payload)
  return renderExamPdf({
    exam,
    institution,
    opts: {
      answerKey: args.answerKey,
      shuffleSeed: args.shuffleSeed,
      versionLabel: args.versionLabel,
    },
  })
}
