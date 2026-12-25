import 'server-only'
import { APIError, type Payload } from 'payload'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import { safeName } from '@@/domains/shared/kernel/text'
import { findInstitution, findSchoolClass, findStudent } from '../infrastructure/document-repository'
import { createBaseDoc } from '../infrastructure/pdf/document-builder'
import { assertDocumentAccess } from './assert-document-access'

/**
 * @summary
 * Issues the enrollment declaration PDF for a student.
 *
 * @param args - Payload instance, authenticated user and student ID.
 * @returns PDF bytes and filename.
 *
 * @example
 * ```ts
 * const { bytes, filename } = await issueEnrollmentDeclaration({ payload, user, studentId: '1' })
 * ```
 */
export async function issueEnrollmentDeclaration(args: {
  payload: Payload
  user: unknown
  studentId: string
}) {
  if (!(await assertDocumentAccess(args))) throw new APIError('Não autorizado.', 401)

  const { payload, studentId } = args
  const [institution, student] = await Promise.all([
    findInstitution(payload),
    findStudent(payload, studentId),
  ])
  const classId = await resolveCurrentSchoolClassId({
    payload,
    studentId,
    fallbackSchoolClass: student.schoolClass,
  })
  const schoolClass = classId
    ? await findSchoolClass(payload, classId)
    : student.schoolClass && typeof student.schoolClass === 'object'
      ? student.schoolClass
      : null

  const doc = await createBaseDoc('DECLARAÇÃO DE MATRÍCULA', institution)
  doc.drawLine(
    'Declaramos, para os devidos fins, que o(a) aluno(a) abaixo identificado(a) está regularmente matriculado(a) nesta instituição.',
    { size: 11, lineGap: 10 },
  )
  doc.drawKeyValue('Aluno(a)', student.name || '—')
  doc.drawKeyValue('Matrícula', student.registrationNumber || '—')
  doc.drawKeyValue('CPF', student.cpf || '—')
  doc.drawKeyValue('Turma', schoolClass?.name || '—')
  doc.drawKeyValue('Ano letivo', schoolClass?.year ? String(schoolClass.year) : '—')
  doc.setY(doc.getY() - 8)
  doc.drawLine(`Data de emissão: ${new Date().toLocaleDateString('pt-BR')}`, {
    size: 10,
    lineGap: 18,
  })
  doc.drawLine('__________________________________________', { size: 10, lineGap: 4 })
  doc.drawLine('Secretaria Acadêmica', { size: 10, lineGap: 2 })
  return doc.finish(`${safeName(student.name || 'aluno')}-declaracao-matricula.pdf`)
}
