import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import type { Payload } from 'payload'
import { relId } from '../access'
import { getAcademicSettings } from '@@/domains/governance/application/get-academic-settings'
import { calculateAverage } from '@@/domains/governance/domain/average-rule'
import { round1 } from '@@/domains/shared/kernel/rounding'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import { toDateOnly } from '@@/domains/shared/kernel/date-only'

type RGB = ReturnType<typeof rgb>

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(test, size) <= maxWidth) line = test
    else {
      if (line) lines.push(line)
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = ''
        for (const ch of word) {
          const t = chunk + ch
          if (font.widthOfTextAtSize(t, size) <= maxWidth) chunk = t
          else { if (chunk) lines.push(chunk); chunk = ch }
        }
        line = chunk
      } else line = word
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

function hexToRgb(hex?: string | null) {
  const v = (hex || '').replace('#', '').trim()
  if (/^[0-9a-fA-F]{6}$/.test(v)) {
    const n = parseInt(v, 16)
    return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
  }
  return rgb(0.29, 0.18, 0.51)
}

function safeName(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'documento'
}

async function getInstitution(payload: Payload) {
  const res = await payload.find({ collection: 'institutions', limit: 1, depth: 1, overrideAccess: true })
  return (res.docs[0] as any) || null
}

async function getStudent(payload: Payload, studentId: string) {
  return payload.findByID({ collection: 'users', id: studentId, depth: 1, overrideAccess: true }) as any
}

function drawFooter(page: PDFPage, font: PDFFont, width: number, margin: number, footerText?: string | null) {
  const text = footerText || 'Documento gerado pelo SIGMAA'
  page.drawLine({ start: { x: margin, y: margin + 18 }, end: { x: width - margin, y: margin + 18 }, thickness: 0.5, color: rgb(0.85,0.85,0.85) })
  const size = 8
  const textWidth = font.widthOfTextAtSize(text, size)
  page.drawText(text, { x: Math.max(margin, (width - textWidth) / 2), y: margin + 8, size, font, color: rgb(0.35,0.35,0.35) })
}

function makeDocContext() {
  return { pageMargin: 42 }
}

async function createBaseDoc(title: string, institution: any) {
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const primary = hexToRgb(institution?.primaryColor)
  const secondary = hexToRgb(institution?.secondaryColor)
  const pageMargin = 42
  let page = pdf.addPage()
  let { width, height } = page.getSize()
  let y = height - pageMargin

  const drawHeader = () => {
    page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: rgb(0.985, 0.985, 0.99) })
    page.drawRectangle({ x: 0, y: height - 92, width, height: 4, color: secondary })
    page.drawText(institution?.name || 'Instituição', { x: pageMargin, y: height - 36, size: 16, font: fontBold, color: primary })
    const sub = [institution?.acronym, institution?.documentHeader].filter(Boolean).join(' · ')
    if (sub) page.drawText(sub, { x: pageMargin, y: height - 52, size: 9, font, color: rgb(0.25,0.25,0.25) })
    page.drawText(title, { x: pageMargin, y: height - 74, size: 11, font: fontBold, color: rgb(0.15,0.15,0.15) })
    y = height - 112
  }

  const ensureSpace = (needed: number) => {
    if (y - needed < pageMargin + 40) {
      drawFooter(page, font, width, pageMargin, institution?.documentFooter)
      page = pdf.addPage()
      ;({ width, height } = page.getSize())
      y = height - pageMargin
      page.drawText(institution?.name || 'Instituição', { x: pageMargin, y, size: 10, font: fontBold, color: primary })
      y -= 18
    }
  }

  const drawLine = (text: string, opts?: { bold?: boolean; size?: number; color?: RGB; indent?: number; lineGap?: number }) => {
    const size = opts?.size ?? 10
    const usedFont = opts?.bold ? fontBold : font
    const indent = opts?.indent ?? 0
    const maxWidth = width - pageMargin * 2 - indent
    for (const line of wrapText(text, usedFont, size, maxWidth)) {
      ensureSpace(size + 4)
      page.drawText(line, { x: pageMargin + indent, y, size, font: usedFont, color: opts?.color ?? rgb(0.1,0.1,0.1) })
      y -= size + (opts?.lineGap ?? 4)
    }
  }

  const drawKeyValue = (label: string, value: string) => {
    drawLine(`${label}: ${value}`, { size: 10, lineGap: 3 })
  }

  const drawTableRow = (cols: string[], widths: number[], opts?: { bold?: boolean; fill?: RGB }) => {
    const size = 9
    const lineHeight = 14
    ensureSpace(lineHeight + 4)
    const rowY = y
    if (opts?.fill) {
      page.drawRectangle({ x: pageMargin, y: rowY - 3, width: width - pageMargin * 2, height: lineHeight + 2, color: opts.fill })
    }
    let x = pageMargin
    cols.forEach((col, i) => {
      const w = widths[i] || 60
      const usedFont = opts?.bold ? fontBold : font
      const lines = wrapText(col, usedFont, size, w - 6)
      page.drawText(lines[0] || '', { x: x + 2, y: rowY, size, font: usedFont, color: rgb(0.1,0.1,0.1) })
      x += w
    })
    y -= lineHeight
  }

  drawHeader()
  return { pdf, font, fontBold, primary, secondary, pageMargin, getPage: () => page, getSize: () => ({ width, height }), getY: () => y, setY: (v: number) => { y = v }, ensureSpace, drawLine, drawKeyValue, drawTableRow, drawFooter: () => drawFooter(page, font, width, pageMargin, institution?.documentFooter), finish: async (filename: string) => { drawFooter(page, font, width, pageMargin, institution?.documentFooter); return { bytes: await pdf.save(), filename } } }
}

export async function buildEnrollmentDeclarationPdf(payload: Payload, studentId: string) {
  const [institution, student] = await Promise.all([getInstitution(payload), getStudent(payload, studentId)])
  const classId = await resolveCurrentSchoolClassId({ payload, studentId, fallbackSchoolClass: student.schoolClass })
  const schoolClass = classId ? await payload.findByID({ collection: 'school-classes', id: classId, depth: 0, overrideAccess: true }).catch(() => null) as any : (student.schoolClass && typeof student.schoolClass === 'object' ? student.schoolClass : null)

  const doc = await createBaseDoc('DECLARAÇÃO DE MATRÍCULA', institution)
  doc.drawLine(`Declaramos, para os devidos fins, que o(a) aluno(a) abaixo identificado(a) está regularmente matriculado(a) nesta instituição.`, { size: 11, lineGap: 10 })
  doc.drawKeyValue('Aluno(a)', student.name || '—')
  doc.drawKeyValue('Matrícula', student.registrationNumber || '—')
  doc.drawKeyValue('CPF', student.cpf || '—')
  doc.drawKeyValue('Turma', schoolClass?.name || '—')
  doc.drawKeyValue('Ano letivo', schoolClass?.year ? String(schoolClass.year) : '—')
  doc.setY(doc.getY() - 8)
  doc.drawLine(`Data de emissão: ${new Date().toLocaleDateString('pt-BR')}`, { size: 10, lineGap: 18 })
  doc.drawLine('__________________________________________', { size: 10, lineGap: 4 })
  doc.drawLine('Secretaria Acadêmica', { size: 10, lineGap: 2 })
  return doc.finish(`${safeName(student.name || 'aluno')}-declaracao-matricula.pdf`)
}

async function getStudentAcademicData(payload: Payload, studentId: string) {
  const settings = await getAcademicSettings(payload)
  const student = await getStudent(payload, studentId)
  const schoolClassId = await resolveCurrentSchoolClassId({ payload, studentId, fallbackSchoolClass: student.schoolClass })
  const schoolClass = schoolClassId
    ? await payload.findByID({ collection: 'school-classes', id: schoolClassId, depth: 0, overrideAccess: true }).catch(() => null) as any
    : (student.schoolClass && typeof student.schoolClass === 'object' ? student.schoolClass : null)

  const [assignmentsRes, periodsRes, enrollmentsRes] = await Promise.all([
    schoolClassId
      ? payload.find({ collection: 'teaching-assignments', where: { schoolClass: { equals: schoolClassId } }, depth: 1, pagination: false, overrideAccess: true })
      : Promise.resolve({ docs: [] as any[] }),
    payload.find({ collection: 'academic-periods', sort: 'startDate', limit: 200, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'enrollments', where: { student: { equals: studentId } }, sort: '-academicYear', depth: 1, limit: 200, overrideAccess: true }),
  ])

  const assignments = assignmentsRes.docs as any[]
  const periods = periodsRes.docs as any[]

  const rows = [] as any[]
  for (const a of assignments) {
    const subject = a.subject && typeof a.subject === 'object' ? a.subject : null
    const teacher = a.teacher && typeof a.teacher === 'object' ? a.teacher : null
    const [gradesRes, attendanceRes] = await Promise.all([
      payload.find({ collection: 'grades', where: { and: [{ student: { equals: studentId } }, { 'assessment.teachingAssignment': { equals: String(a.id) } }] }, depth: 1, limit: 500, overrideAccess: true }),
      payload.find({ collection: 'attendance', where: { and: [{ student: { equals: studentId } }, { teachingAssignment: { equals: String(a.id) } }] }, depth: 0, limit: 1000, overrideAccess: true }),
    ])

    const grades = (gradesRes.docs as any[]).map((g) => {
      const assessment = g.assessment && typeof g.assessment === 'object' ? g.assessment : null
      return {
        score: typeof g.score === 'number' ? g.score : Number(g.score),
        maxScore: typeof assessment?.maxScore === 'number' ? assessment.maxScore : 10,
        weight: typeof assessment?.weight === 'number' ? assessment.weight : 1,
        appliedOn: assessment?.appliedOn ?? null,
      }
    })

    const lessons = attendanceRes.docs.length
    const absences = (attendanceRes.docs as any[]).filter((r) => !r.present).length
    rows.push({
      assignmentId: String(a.id),
      subjectName: subject?.name || 'Disciplina',
      teacherName: teacher?.name || '—',
      grades,
      lessons,
      absences,
      attendancePct: lessons ? round1(((lessons - absences) / lessons) * 100) : null,
      overallAverage: (() => { const v = calculateAverage(grades, settings.averageCalculationRule); return v == null ? null : round1(v) })(),
    })
  }

  rows.sort((a,b) => a.subjectName.localeCompare(b.subjectName, 'pt-BR'))
  return { student, schoolClass, settings, periods, rows, enrollments: enrollmentsRes.docs as any[] }
}

export async function buildReportCardPdf(payload: Payload, studentId: string, periodId?: string) {
  const [institution, data] = await Promise.all([getInstitution(payload), getStudentAcademicData(payload, studentId)])
  const { student, schoolClass, settings, periods, rows } = data
  const selectedPeriods = periodId ? periods.filter((p: any) => String(p.id) === String(periodId)) : periods
  const doc = await createBaseDoc('BOLETIM ESCOLAR', institution)

  doc.drawKeyValue('Aluno(a)', student.name || '—')
  doc.drawKeyValue('Matrícula', student.registrationNumber || '—')
  doc.drawKeyValue('Turma', schoolClass?.name || '—')
  doc.drawKeyValue('Ano letivo', schoolClass?.year ? String(schoolClass.year) : '—')
  doc.drawKeyValue('Regra de média', settings.averageCalculationRule === 'simple_arithmetic' ? 'Média aritmética simples' : 'Média ponderada por peso')
  doc.drawKeyValue('Média mínima', String(settings.minAverage))
  doc.setY(doc.getY() - 6)

  const periodsToRender = selectedPeriods.length ? selectedPeriods : [{ id: 'all', name: 'Período atual / geral' }]
  for (const period of periodsToRender as any[]) {
    doc.drawLine(`Período: ${period.name || '—'}`, { bold: true, size: 11, lineGap: 6 })
    const widths = [170, 70, 70, 70, 80]
    doc.drawTableRow(['Disciplina', 'Média', 'Freq.%', 'Faltas', 'Situação'], widths, { bold: true, fill: rgb(0.95,0.95,0.97) })
    for (const row of rows) {
      let avg = row.overallAverage
      let attendancePct = row.attendancePct
      let absences = row.absences
      if (period.startDate && period.endDate) {
        const start = toDateOnly(period.startDate)
        const end = toDateOnly(period.endDate)
        const periodGrades = row.grades.filter((g: any) => g.appliedOn && toDateOnly(g.appliedOn) >= start && toDateOnly(g.appliedOn) <= end)
        const v = calculateAverage(periodGrades, settings.averageCalculationRule)
        avg = v == null ? null : round1(v)
        // attendance by period not linked directly; keep overall as fallback
      }
      const situation = avg == null ? '—' : avg >= settings.minAverage ? 'Aprov./Em dia' : 'Abaixo da média'
      doc.drawTableRow([
        row.subjectName,
        avg == null ? '—' : avg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
        attendancePct == null ? '—' : `${attendancePct.toLocaleString('pt-BR')}%`,
        String(absences ?? 0),
        situation,
      ], widths)
    }
    doc.setY(doc.getY() - 8)
  }

  return doc.finish(`${safeName(student.name || 'aluno')}-boletim.pdf`)
}

export async function buildTranscriptPdf(payload: Payload, studentId: string) {
  const [institution, data] = await Promise.all([getInstitution(payload), getStudentAcademicData(payload, studentId)])
  const { student, settings, periods, rows, enrollments } = data
  const doc = await createBaseDoc('HISTÓRICO ESCOLAR', institution)

  doc.drawKeyValue('Aluno(a)', student.name || '—')
  doc.drawKeyValue('Matrícula', student.registrationNumber || '—')
  doc.drawKeyValue('CPF', student.cpf || '—')
  doc.drawKeyValue('Data de nascimento', student.birthDate ? new Date(student.birthDate).toLocaleDateString('pt-BR') : '—')
  doc.setY(doc.getY() - 4)

  doc.drawLine('Matrículas / vínculos', { bold: true, size: 11, lineGap: 6 })
  if (!enrollments.length) {
    doc.drawLine('Nenhum histórico de matrícula registrado.', { size: 10, lineGap: 6 })
  } else {
    const widths = [220, 80, 90, 90]
    doc.drawTableRow(['Turma', 'Ano', 'Situação', 'Início'], widths, { bold: true, fill: rgb(0.95,0.95,0.97) })
    for (const e of enrollments) {
      const cls = e.schoolClass && typeof e.schoolClass === 'object' ? e.schoolClass : null
      doc.drawTableRow([
        cls?.name || '—',
        String(e.academicYear || '—'),
        String(e.status || '—'),
        e.startDate ? new Date(e.startDate).toLocaleDateString('pt-BR') : '—',
      ], widths)
    }
  }

  doc.setY(doc.getY() - 8)
  doc.drawLine('Resultados por disciplina (consolidado atual)', { bold: true, size: 11, lineGap: 6 })
  const widths = [200, 70, 70, 70, 70]
  doc.drawTableRow(['Disciplina', 'Média', 'Freq.%', 'Faltas', 'Aulas'], widths, { bold: true, fill: rgb(0.95,0.95,0.97) })
  for (const row of rows) {
    doc.drawTableRow([
      row.subjectName,
      row.overallAverage == null ? '—' : row.overallAverage.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      row.attendancePct == null ? '—' : `${row.attendancePct.toLocaleString('pt-BR')}%`,
      String(row.absences ?? 0),
      String(row.lessons ?? 0),
    ], widths)
  }

  if (periods.length) {
    doc.setY(doc.getY() - 8)
    doc.drawLine('Evolução por período (média geral das disciplinas no período)', { bold: true, size: 11, lineGap: 6 })
    const pw = [220, 100]
    doc.drawTableRow(['Período', 'Média'], pw, { bold: true, fill: rgb(0.95,0.95,0.97) })
    for (const p of periods as any[]) {
      const start = toDateOnly(p.startDate)
      const end = toDateOnly(p.endDate)
      const all = rows.flatMap((r: any) => r.grades.filter((g: any) => g.appliedOn && toDateOnly(g.appliedOn) >= start && toDateOnly(g.appliedOn) <= end).map((g: any) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })))
      const avg = calculateAverage(all, settings.averageCalculationRule)
      doc.drawTableRow([p.name || '—', avg == null ? '—' : round1(avg).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })], pw)
    }
  }

  doc.setY(doc.getY() - 10)
  doc.drawLine(`Emitido em ${new Date().toLocaleDateString('pt-BR')}.`, { size: 9, color: rgb(0.3,0.3,0.3) })
  return doc.finish(`${safeName(student.name || 'aluno')}-historico-escolar.pdf`)
}
