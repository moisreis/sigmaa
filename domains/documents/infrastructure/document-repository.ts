import type { Payload } from 'payload'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings-use-case'
import { calculateAverage } from '@@/domains/governance/domain/average-rule-domain'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'
import type { GradeRecord, SubjectAcademicRow } from '../domain/academic-record-domain'

export type StudentAcademicData = {
  student: Record<string, any>
  schoolClass: Record<string, any> | null
  settings: Awaited<ReturnType<typeof getAcademicSettings>>
  periods: Array<Record<string, any>>
  rows: SubjectAcademicRow[]
  enrollments: Array<Record<string, any>>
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
 * Loads a student user document.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @returns User document.
 *
 * @example
 * ```ts
 * const student = await findStudent(payload, '1')
 * ```
 */
export async function findStudent(payload: Payload, studentId: string) {
  return (await payload.findByID({
    collection: 'users',
    id: studentId,
    depth: 1,
    overrideAccess: true,
  })) as Record<string, any>
}

/**
 * @summary
 * Loads a school class by ID.
 *
 * @param payload - Initialized Payload instance.
 * @param classId - School class ID.
 * @returns School class document, or null.
 *
 * @example
 * ```ts
 * const schoolClass = await findSchoolClass(payload, '3')
 * ```
 */
export async function findSchoolClass(payload: Payload, classId: string) {
  return (await payload.findByID({
    collection: 'school-classes',
    id: classId,
    depth: 0,
    overrideAccess: true,
  }).catch(() => null)) as Record<string, any> | null
}

/**
 * @summary
 * Collects the academic data required to issue report cards and transcripts.
 *
 * @param payload - Initialized Payload instance.
 * @param studentId - Student user ID.
 * @returns Student, class, settings, periods, subject rows and enrollments.
 *
 * @example
 * ```ts
 * const data = await getStudentAcademicData(payload, '1')
 * ```
 */
export async function getStudentAcademicData(
  payload: Payload,
  studentId: string,
): Promise<StudentAcademicData> {
  const settings = await getAcademicSettings(payload)
  const student = await findStudent(payload, studentId)
  const schoolClassId = await resolveCurrentSchoolClassId({
    payload,
    studentId,
    fallbackSchoolClass: student.schoolClass,
  })
  const schoolClass = schoolClassId
    ? await findSchoolClass(payload, schoolClassId)
    : student.schoolClass && typeof student.schoolClass === 'object'
      ? student.schoolClass
      : null

  const [assignmentsRes, periodsRes, enrollmentsRes] = await Promise.all([
    schoolClassId
      ? payload.find({
          collection: 'teaching-assignments',
          where: { schoolClass: { equals: schoolClassId } },
          depth: 1,
          pagination: false,
          overrideAccess: true,
        })
      : Promise.resolve({ docs: [] as any[] }),
    payload.find({
      collection: 'academic-periods',
      sort: 'startDate',
      limit: 200,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'enrollments',
      where: { student: { equals: studentId } },
      sort: '-academicYear',
      depth: 1,
      limit: 200,
      overrideAccess: true,
    }),
  ])

  const rows: SubjectAcademicRow[] = []
  for (const a of assignmentsRes.docs as Array<Record<string, any>>) {
    const subject = a.subject && typeof a.subject === 'object' ? a.subject : null
    const teacher = a.teacher && typeof a.teacher === 'object' ? a.teacher : null
    const [gradesRes, attendanceRes] = await Promise.all([
      payload.find({
        collection: 'grades',
        where: {
          and: [
            { student: { equals: studentId } },
            { 'assessment.teachingAssignment': { equals: String(a.id) } },
          ],
        },
        depth: 1,
        limit: 500,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'attendance',
        where: {
          and: [
            { student: { equals: studentId } },
            { teachingAssignment: { equals: String(a.id) } },
          ],
        },
        depth: 0,
        limit: 1000,
        overrideAccess: true,
      }),
    ])

    const grades: GradeRecord[] = (gradesRes.docs as Array<Record<string, any>>).map((g) => {
      const assessment = g.assessment && typeof g.assessment === 'object' ? g.assessment : null
      return {
        score: typeof g.score === 'number' ? g.score : Number(g.score),
        maxScore: typeof assessment?.maxScore === 'number' ? assessment.maxScore : 10,
        weight: typeof assessment?.weight === 'number' ? assessment.weight : 1,
        appliedOn: assessment?.appliedOn ?? null,
      }
    })

    const lessons = attendanceRes.docs.length
    const absences = (attendanceRes.docs as Array<{ present: boolean }>).filter((r) => !r.present).length
    const v = calculateAverage(grades, settings.averageCalculationRule)

    rows.push({
      assignmentId: String(a.id),
      subjectName: subject?.name || 'Disciplina',
      teacherName: teacher?.name || '—',
      grades,
      lessons,
      absences,
      attendancePct: lessons ? round1(((lessons - absences) / lessons) * 100) : null,
      overallAverage: v == null ? null : round1(v),
    })
  }

  rows.sort((a, b) => a.subjectName.localeCompare(b.subjectName, 'pt-BR'))

  return {
    student,
    schoolClass,
    settings,
    periods: periodsRes.docs as Array<Record<string, any>>,
    rows,
    enrollments: enrollmentsRes.docs as Array<Record<string, any>>,
  }
}
