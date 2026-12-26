export type ObjectiveAnswer = {
  examQuestionIndex: number
  selectedOptionIndex: number | null
}

export type ObjectiveQuestionDetail = {
  index: number
  type: string
  points: number
  earned: number | null
  selectedIndex: number | null
  correctIndex: number | null
  isCorrect: boolean | null
}

export type ObjectiveGradeResult = {
  objectiveTotal: number
  objectiveCorrect: number
  objectivePoints: number
  objectiveEarned: number
  essayPoints: number
  totalPoints: number
  suggestedScore: number
  details: ObjectiveQuestionDetail[]
}

export type ExamQuestionItem = {
  points?: number
  question?: {
    type?: string
    options?: Array<{ isCorrect?: boolean }>
  } | null
}

/**
 * @summary
 * Grades objective questions of an exam from the answer key.
 *
 * Essay questions are excluded from automatic grading.
 *
 * @param exam - Exam document with populated questions.
 * @param answers - Student answers indexed by question position.
 * @returns Objective score and per-question details.
 *
 * @example
 * ```ts
 * gradeObjectiveExam(exam, [{ examQuestionIndex: 0, selectedOptionIndex: 1 }])
 * ```
 */
export function gradeObjectiveExam(
  exam: { questions?: ExamQuestionItem[] },
  answers: ObjectiveAnswer[],
): ObjectiveGradeResult {
  const items = Array.isArray(exam.questions) ? exam.questions : []
  const answerMap = new Map<number, number | null>()
  for (const a of answers || []) {
    answerMap.set(Number(a.examQuestionIndex), a.selectedOptionIndex == null ? null : Number(a.selectedOptionIndex))
  }

  let objectivePoints = 0
  let objectiveEarned = 0
  let objectiveCorrect = 0
  let objectiveTotal = 0
  let essayPoints = 0

  const details: ObjectiveQuestionDetail[] = items.map((item, index) => {
    const q = item?.question && typeof item.question === 'object' ? item.question : null
    const points = typeof item.points === 'number' ? item.points : 1
    const type = q?.type || 'objective'
    if (type === 'objective') {
      objectiveTotal += 1
      objectivePoints += points
      const options = Array.isArray(q?.options) ? q.options : []
      const correctIndex = options.findIndex((o) => Boolean(o?.isCorrect))
      const selectedIndex = answerMap.has(index) ? (answerMap.get(index) ?? null) : null
      const isCorrect = correctIndex >= 0 && selectedIndex === correctIndex
      const earned = isCorrect ? points : 0
      if (isCorrect) objectiveCorrect += 1
      objectiveEarned += earned
      return { index, type, points, earned, selectedIndex, correctIndex, isCorrect }
    }
    essayPoints += points
    return { index, type, points, earned: null, selectedIndex: null, correctIndex: null, isCorrect: null }
  })

  return {
    objectiveTotal,
    objectiveCorrect,
    objectivePoints,
    objectiveEarned,
    essayPoints,
    totalPoints: objectivePoints + essayPoints,
    suggestedScore: objectiveEarned, // only objective auto-graded
    details,
  }
}
