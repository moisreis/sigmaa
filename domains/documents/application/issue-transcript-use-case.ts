import { APIError, type Payload } from 'payload'
import { rgb } from 'pdf-lib'
import { calculateAverage } from '@@/domains/governance/domain/average-rule-domain'
import { toDateOnly } from '@@/domains/shared/kernel/date-only-kernel'
import { round1 } from '@@/domains/shared/kernel/rounding-kernel'
import { safeName } from '@@/domains/shared/kernel/text-kernel'
import { findInstitution, getStudentAcademicData } from '../infrastructure/document-repository'
import { createBaseDoc } from '../infrastructure/pdf/branded-document-pdf'
import { assertDocumentAccess } from './assert-document-access-use-case'

/**
 * @summary
 * Issues the student academic transcript PDF.
 *
 * @param args - Payload instance, authenticated user and student ID.
 * @returns PDF bytes and filename.
 *
 * @example
 * ```ts
 * const { bytes, filename } = await issueTranscript({ payload, user, studentId: '1' })
 * ```
 */
export async function issueTranscript(args: {
  payload: Payload
  user: unknown
  studentId: string
}) {
  if (!(await assertDocumentAccess(args))) throw new APIError('Não autorizado.', 401)

  const { payload, studentId } = args
  const [institution, data] = await Promise.all([
    findInstitution(payload),
    getStudentAcademicData(payload, studentId),
  ])
  const { student, settings, periods, rows, enrollments } = data
  const doc = await createBaseDoc('HISTÓRICO ESCOLAR', institution)

  doc.drawKeyValue('Aluno(a)', student.name || '—')
  doc.drawKeyValue('Matrícula', student.registrationNumber || '—')
  doc.drawKeyValue('CPF', student.cpf || '—')
  doc.drawKeyValue(
    'Data de nascimento',
    student.birthDate ? new Date(student.birthDate).toLocaleDateString('pt-BR') : '—',
  )
  doc.setY(doc.getY() - 4)

  doc.drawLine('Matrículas / vínculos', { bold: true, size: 11, lineGap: 6 })
  if (!enrollments.length) {
    doc.drawLine('Nenhum histórico de matrícula registrado.', { size: 10, lineGap: 6 })
  } else {
    const widths = [220, 80, 90, 90]
    doc.drawTableRow(['Turma', 'Ano', 'Situação', 'Início'], widths, {
      bold: true,
      fill: rgb(0.95, 0.95, 0.97),
    })
    for (const e of enrollments) {
      const cls = e.schoolClass && typeof e.schoolClass === 'object' ? e.schoolClass : null
      doc.drawTableRow(
        [
          cls?.name || '—',
          String(e.academicYear || '—'),
          String(e.status || '—'),
          e.startDate ? new Date(e.startDate).toLocaleDateString('pt-BR') : '—',
        ],
        widths,
      )
    }
  }

  doc.setY(doc.getY() - 8)
  doc.drawLine('Resultados por disciplina (consolidado atual)', { bold: true, size: 11, lineGap: 6 })
  const widths = [200, 70, 70, 70, 70]
  doc.drawTableRow(['Disciplina', 'Média', 'Freq.%', 'Faltas', 'Aulas'], widths, {
    bold: true,
    fill: rgb(0.95, 0.95, 0.97),
  })
  for (const row of rows) {
    doc.drawTableRow(
      [
        row.subjectName,
        row.overallAverage == null
          ? '—'
          : row.overallAverage.toLocaleString('pt-BR', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            }),
        row.attendancePct == null ? '—' : `${row.attendancePct.toLocaleString('pt-BR')}%`,
        String(row.absences ?? 0),
        String(row.lessons ?? 0),
      ],
      widths,
    )
  }

  if (periods.length) {
    doc.setY(doc.getY() - 8)
    doc.drawLine('Evolução por período (média geral das disciplinas no período)', {
      bold: true,
      size: 11,
      lineGap: 6,
    })
    const pw = [220, 100]
    doc.drawTableRow(['Período', 'Média'], pw, { bold: true, fill: rgb(0.95, 0.95, 0.97) })
    for (const p of periods) {
      const start = toDateOnly(p.startDate)
      const end = toDateOnly(p.endDate)
      const all = rows.flatMap((r) =>
        r.grades
          .filter((g) => g.appliedOn && toDateOnly(g.appliedOn) >= start && toDateOnly(g.appliedOn) <= end)
          .map((g) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })),
      )
      const avg = calculateAverage(all, settings.averageCalculationRule)
      doc.drawTableRow([
        p.name || '—',
        avg == null
          ? '—'
          : round1(avg).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      ], pw)
    }
  }

  doc.setY(doc.getY() - 10)
  doc.drawLine(`Emitido em ${new Date().toLocaleDateString('pt-BR')}.`, {
    size: 9,
    color: rgb(0.3, 0.3, 0.3),
  })
  return doc.finish(`${safeName(student.name || 'aluno')}-historico-escolar.pdf`)
}
