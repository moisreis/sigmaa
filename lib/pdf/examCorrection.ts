import type { Payload } from 'payload'
import { relId } from '../access'

export type ObjectiveAnswer = {
  examQuestionIndex: number
  selectedOptionIndex: number | null
}

export async function getExamWithQuestions(payload: Payload, examId: string) {
  return payload.findByID({ collection: 'exams', id: examId, depth: 2, overrideAccess: true }) as any
}

export function gradeObjectiveExam(exam: any, answers: ObjectiveAnswer[]) {
  const items = Array.isArray(exam.questions) ? exam.questions : []
  const answerMap = new Map<number, number | null>()
  for (const a of answers || []) answerMap.set(Number(a.examQuestionIndex), a.selectedOptionIndex == null ? null : Number(a.selectedOptionIndex))

  let objectivePoints = 0
  let objectiveEarned = 0
  let objectiveCorrect = 0
  let objectiveTotal = 0
  let essayPoints = 0

  const details = items.map((item: any, index: number) => {
    const q = item?.question && typeof item.question === 'object' ? item.question : null
    const points = typeof item.points === 'number' ? item.points : 1
    const type = q?.type || 'objective'
    if (type === 'objective') {
      objectiveTotal += 1
      objectivePoints += points
      const options = Array.isArray(q?.options) ? q.options : []
      const correctIndex = options.findIndex((o: any) => Boolean(o?.isCorrect))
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

export async function consolidateExamGrade(args: {
  payload: Payload
  examId: string
  studentId: string
  objectiveAnswers?: ObjectiveAnswer[]
  essayScore?: number
  finalScore?: number
}) {
  const { payload, examId, studentId } = args
  const exam = await getExamWithQuestions(payload, examId)
  const assessmentId = relId(exam.assessment)
  if (!assessmentId) throw new Error('A prova não está vinculada a uma avaliação.')

  const assessment = await payload.findByID({ collection: 'assessments', id: assessmentId, depth: 0, overrideAccess: true }) as any
  const result = gradeObjectiveExam(exam, args.objectiveAnswers || [])
  const essayScore = typeof args.essayScore === 'number' ? args.essayScore : 0
  const computed = Math.max(0, Math.min(result.totalPoints, result.objectiveEarned + essayScore))
  const finalScore = typeof args.finalScore === 'number' ? args.finalScore : computed

  const existing = await payload.find({
    collection: 'grades',
    where: { and: [{ assessment: { equals: assessmentId } }, { student: { equals: studentId } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  let gradeDoc
  if (existing.docs[0]) {
    gradeDoc = await payload.update({
      collection: 'grades',
      id: String(existing.docs[0].id),
      data: { score: finalScore } as any,
      overrideAccess: true,
      depth: 0,
    })
  } else {
    gradeDoc = await payload.create({
      collection: 'grades',
      data: { assessment: assessmentId, student: studentId, score: finalScore } as any,
      overrideAccess: true,
      depth: 0,
    })
  }

  return { exam, assessment, result: { ...result, essayScore, computed, finalScore }, grade: gradeDoc }
}
