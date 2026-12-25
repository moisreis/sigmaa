import 'server-only'
import type { Payload } from 'payload'

/**
 * @summary
 * Loads an exam with its questions and populated assessment chain.
 *
 * @param payload - Initialized Payload instance.
 * @param examId - Exam ID.
 * @returns Exam document.
 *
 * @example
 * ```ts
 * const exam = await findExamWithQuestions(payload, '1')
 * ```
 */
export async function findExamWithQuestions(payload: Payload, examId: string) {
  return (await payload.findByID({
    collection: 'exams',
    id: examId,
    depth: 2,
    overrideAccess: true,
  })) as Record<string, any>
}

/**
 * @summary
 * Loads the institution record used for document branding.
 *
 * @param payload - Initialized Payload instance.
 * @returns Institution document, or null.
 *
 * @example
 * ```ts
 * const institution = await findInstitution(payload)
 * ```
 */
export async function findInstitution(payload: Payload) {
  const res = await payload.find({
    collection: 'institutions',
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  return (res.docs[0] as Record<string, any>) ?? null
}

/**
 * @summary
 * Loads an assessment document.
 *
 * @param payload - Initialized Payload instance.
 * @param assessmentId - Assessment ID.
 * @returns Assessment document.
 *
 * @example
 * ```ts
 * const assessment = await findAssessment(payload, '2')
 * ```
 */
export async function findAssessment(payload: Payload, assessmentId: string) {
  return (await payload.findByID({
    collection: 'assessments',
    id: assessmentId,
    depth: 0,
    overrideAccess: true,
  })) as Record<string, any>
}

/**
 * @summary
 * Finds an existing grade for a student in an assessment.
 *
 * @param payload - Initialized Payload instance.
 * @param assessmentId - Assessment ID.
 * @param studentId - Student user ID.
 * @returns Grade document, or null.
 *
 * @example
 * ```ts
 * const grade = await findGradeForAssessmentAndStudent(payload, '2', '3')
 * ```
 */
export async function findGradeForAssessmentAndStudent(
  payload: Payload,
  assessmentId: string,
  studentId: string,
) {
  const { docs } = await payload.find({
    collection: 'grades',
    where: {
      and: [{ assessment: { equals: assessmentId } }, { student: { equals: studentId } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return docs[0] ?? null
}

/**
 * @summary
 * Creates or updates the consolidated grade of a student.
 *
 * @param payload - Initialized Payload instance.
 * @param args - Existing grade ID (if any), assessment, student and final score.
 * @returns Persisted grade document.
 *
 * @example
 * ```ts
 * await saveGrade(payload, { assessmentId: '2', studentId: '3', score: 8 })
 * ```
 */
export async function saveGrade(
  payload: Payload,
  args: {
    id?: string
    assessmentId: string
    studentId: string
    score: number
  },
) {
  if (args.id) {
    return payload.update({
      collection: 'grades',
      id: args.id,
      data: { score: args.score } as any,
      overrideAccess: true,
      depth: 0,
    })
  }

  return payload.create({
    collection: 'grades',
    data: {
      assessment: args.assessmentId,
      student: args.studentId,
      score: args.score,
    } as any,
    overrideAccess: true,
    depth: 0,
  })
}
