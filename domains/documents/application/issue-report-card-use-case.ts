import { APIError, type Payload } from 'payload'
import { rgb } from 'pdf-lib'
import { safeName } from '@@/domains/shared/kernel/text-kernel'
import { averageForPeriod, situationForAverage } from '../domain/academic-record-domain'
import { findInstitution, getStudentAcademicData } from '../infrastructure/document-repository'
import { createBaseDoc } from '../infrastructure/pdf/branded-document-pdf'
import { assertDocumentAccess } from './assert-document-access-use-case'

/**
 * @summary
 * Issues the student report card PDF, optionally scoped to an academic period.
 *
 * @param args - Payload instance, authenticated user, student ID and optional period ID.
 * @returns PDF bytes and filename.
 *
 * @example
 * ```ts
 * const { bytes, filename } = await issueReportCard({ payload, user, studentId: '1' })
 * ```
 */
export async function issueReportCard(args: {
  payload: Payload
  user: unknown
  studentId: string
  periodId?: string
}) {
  if (!(await assertDocumentAccess(args))) throw new APIError('Não autorizado.', 401)

  const { payload, studentId, periodId } = args
  const [institution, data] = await Promise.all([
    findInstitution(payload),
    getStudentAcademicData(payload, studentId),
  ])
  const { student, schoolClass, settings, periods, rows } = data
  const selectedPeriods = periodId
    ? periods.filter((p) => String(p.id) === String(periodId))
    : periods
  const doc = await createBaseDoc('BOLETIM ESCOLAR', institution)

  doc.drawKeyValue('Aluno(a)', student.name || '—')
  doc.drawKeyValue('Matrícula', student.registrationNumber || '—')
  doc.drawKeyValue('Turma', schoolClass?.name || '—')
  doc.drawKeyValue('Ano letivo', schoolClass?.year ? String(schoolClass.year) : '—')
  doc.drawKeyValue(
    'Regra de média',
    settings.averageCalculationRule === 'simple_arithmetic'
      ? 'Média aritmética simples'
      : 'Média ponderada por peso',
  )
  doc.drawKeyValue('Média mínima', String(settings.minAverage))
  doc.setY(doc.getY() - 6)

  const periodsToRender = selectedPeriods.length
    ? selectedPeriods
    : [{ id: 'all', registrationNumber: 'Período atual / geral' }]
  for (const period of periodsToRender) {
    doc.drawLine(`Período: ${period.registrationNumber || '—'}`, { bold: true, size: 11, lineGap: 6 })
    const widths = [170, 70, 70, 70, 80]
    doc.drawTableRow(
      ['Disciplina', 'Média', 'Freq.%', 'Faltas', 'Situação'],
      widths,
      { bold: true, fill: rgb(0.95, 0.95, 0.97) },
    )
    for (const row of rows) {
      const avg =
        period.startDate && period.endDate
          ? averageForPeriod(row.grades, period, settings.averageCalculationRule)
          : row.overallAverage
      const attendancePct = row.attendancePct
      const absences = row.absences
      doc.drawTableRow(
        [
          row.subjectName,
          avg == null
            ? '—'
            : avg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
          attendancePct == null ? '—' : `${attendancePct.toLocaleString('pt-BR')}%`,
          String(absences ?? 0),
          situationForAverage(avg, settings.minAverage),
        ],
        widths,
      )
    }
    doc.setY(doc.getY() - 8)
  }

  return doc.finish(`${safeName(student.name || 'aluno')}-boletim.pdf`)
}
