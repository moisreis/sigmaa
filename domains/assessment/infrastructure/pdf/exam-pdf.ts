import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import {
  asTextFromRichText,
  examPdfFilename,
  hexToRgb,
  prepareExamItems,
  wrapText,
  type ExamPdfOptions,
} from '../../domain/exam-layout-domain'

export type { ExamPdfOptions }

/**
 * @summary
 * Renders an exam or answer-key PDF with institution branding and optional shuffled version.
 *
 * @param args - Exam, institution and rendering options.
 * @returns PDF bytes and suggested filename.
 *
 * @example
 * ```ts
 * const { bytes, filename } = await renderExamPdf({ exam, institution, opts })
 * ```
 */
export async function renderExamPdf(args: {
  exam: Record<string, any>
  institution: Record<string, any> | null
  opts: ExamPdfOptions
}): Promise<{ bytes: Uint8Array; filename: string }> {
  const { exam, institution, opts } = args
  const assessment = exam.assessment && typeof exam.assessment === 'object' ? exam.assessment : null
  const assignment =
    assessment?.teachingAssignment && typeof assessment.teachingAssignment === 'object'
      ? assessment.teachingAssignment
      : null
  const subject =
    exam.subject && typeof exam.subject === 'object'
      ? exam.subject
      : assignment?.subject && typeof assignment.subject === 'object'
        ? assignment.subject
        : null
  const schoolClass =
    exam.schoolClass && typeof exam.schoolClass === 'object'
      ? exam.schoolClass
      : assignment?.schoolClass && typeof assignment.schoolClass === 'object'
        ? assignment.schoolClass
        : null
  const teacher =
    exam.teacher && typeof exam.teacher === 'object'
      ? exam.teacher
      : assignment?.teacher && typeof assignment.teacher === 'object'
        ? assignment.teacher
        : null

  const items = prepareExamItems(
    Array.isArray(exam.questions) ? exam.questions : [],
    opts.shuffleSeed,
  )

  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const [pr, pg, pb] = hexToRgb(institution?.primaryColor)
  const primary = rgb(pr, pg, pb)
  const pageMargin = 42
  let page = pdf.addPage()
  let { width, height } = page.getSize()
  let y = height - pageMargin

  const ensureSpace = (needed: number) => {
    if (y - needed < pageMargin + 40) {
      drawFooter(page, font, width, pageMargin, institution?.documentFooter)
      page = pdf.addPage()
      ;({ width, height } = page.getSize())
      y = height - pageMargin
      drawHeaderCompact()
    }
  }

  const drawLine = (
    text: string,
    options?: { bold?: boolean; size?: number; color?: any; indent?: number; lineGap?: number },
  ) => {
    const size = options?.size ?? 10
    const usedFont = options?.bold ? fontBold : font
    const indent = options?.indent ?? 0
    const maxWidth = width - pageMargin * 2 - indent
    const lines = wrapText(text, (value) => usedFont.widthOfTextAtSize(value, size), maxWidth)
    for (const line of lines) {
      ensureSpace(size + 4)
      page.drawText(line, {
        x: pageMargin + indent,
        y,
        size,
        font: usedFont,
        color: options?.color ?? rgb(0.1, 0.1, 0.1),
      })
      y -= size + (options?.lineGap ?? 4)
    }
  }

  const drawHeaderCompact = () => {
    page.drawText(institution?.name || 'Instituição', {
      x: pageMargin,
      y,
      size: 10,
      font: fontBold,
      color: primary,
    })
    y -= 14
  }

  // Header
  page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: rgb(0.98, 0.98, 0.99) })
  page.drawText(institution?.name || 'Instituição', {
    x: pageMargin,
    y: height - 36,
    size: 16,
    font: fontBold,
    color: primary,
  })
  const sub = [institution?.acronym, institution?.documentHeader].filter(Boolean).join(' · ')
  if (sub) {
    page.drawText(sub, {
      x: pageMargin,
      y: height - 52,
      size: 9,
      font,
      color: rgb(0.25, 0.25, 0.25),
    })
  }
  const modeLabel = opts.answerKey ? 'GABARITO' : 'PROVA / ATIVIDADE'
  page.drawText(
    opts.versionLabel ? `${modeLabel} · VERSÃO ${opts.versionLabel}` : modeLabel,
    { x: pageMargin, y: height - 74, size: 11, font: fontBold, color: rgb(0.15, 0.15, 0.15) },
  )
  y = height - 112

  const meta = [
    `Disciplina: ${subject?.name || '—'}`,
    `Turma: ${schoolClass?.name || '—'}`,
    `Professor(a): ${teacher?.name || '—'}`,
    `Data: ${assessment?.appliedOn ? new Date(assessment.appliedOn).toLocaleDateString('pt-BR') : '____/____/________'}`,
  ]
  drawLine(exam.code || 'Prova', {
    bold: true,
    size: 14,
    color: rgb(0.08, 0.08, 0.08),
    lineGap: 8,
  })
  for (const line of meta) drawLine(line, { size: 10, lineGap: 3 })
  if (!opts.answerKey) {
    drawLine('Aluno(a): ________________________________________________  Nº: ________', {
      size: 10,
      lineGap: 6,
    })
  }
  if (exam.instructions) {
    y -= 2
    drawLine('Instruções:', { bold: true, size: 10, lineGap: 3 })
    drawLine(String(exam.instructions), { size: 10, lineGap: 6 })
  }
  y -= 4
  page.drawLine({
    start: { x: pageMargin, y: y + 2 },
    end: { x: width - pageMargin, y: y + 2 },
    thickness: 0.7,
    color: rgb(0.85, 0.85, 0.85),
  })
  y -= 10

  let n = 0
  for (const item of items) {
    const q = item?.question && typeof item.question === 'object' ? item.question : null
    if (!q) continue
    n += 1
    const points = typeof item.points === 'number' ? item.points : 1
    const statement = asTextFromRichText(q.statement) || '(Sem enunciado)'
    drawLine(`${n}) (${points.toLocaleString('pt-BR')} pt${points === 1 ? '' : 's'}) ${statement}`, {
      bold: true,
      size: 10,
      lineGap: 4,
    })

    if (q.type === 'objective') {
      const options = Array.isArray(q.options) ? q.options : []
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      options.forEach((opt: any, idx: number) => {
        const letter = letters[idx] || '?'
        const text = asTextFromRichText(opt?.text) || ''
        const isCorrect = Boolean(opt?.isCorrect)
        if (opts.answerKey) {
          drawLine(`${letter}) ${text}${isCorrect ? '  [CORRETA]' : ''}`, {
            size: 10,
            indent: 14,
            lineGap: 3,
            bold: isCorrect,
            color: isCorrect ? rgb(0.05, 0.4, 0.15) : rgb(0.12, 0.12, 0.12),
          })
        } else {
          drawLine(`(   ) ${letter}) ${text}`, { size: 10, indent: 14, lineGap: 3 })
        }
      })
      if (opts.answerKey && !options.some((o: any) => o?.isCorrect)) {
        drawLine('Sem gabarito marcado.', {
          size: 9,
          indent: 14,
          color: rgb(0.7, 0.1, 0.1),
          lineGap: 3,
        })
      }
    } else {
      if (opts.answerKey) {
        drawLine('Questão discursiva (correção manual).', {
          size: 10,
          indent: 14,
          color: rgb(0.25, 0.25, 0.25),
          lineGap: 4,
        })
      } else {
        const lines = Math.max(1, Math.min(30, Number(q.answerLines || 5)))
        for (let i = 0; i < lines; i++) {
          ensureSpace(16)
          page.drawLine({
            start: { x: pageMargin + 14, y },
            end: { x: width - pageMargin, y },
            thickness: 0.5,
            color: rgb(0.75, 0.75, 0.75),
          })
          y -= 14
        }
      }
    }
    y -= 6
  }

  drawFooter(page, font, width, pageMargin, institution?.documentFooter)
  const bytes = await pdf.save()
  return {
    bytes,
    filename: examPdfFilename(exam.code || 'prova', Boolean(opts.answerKey), opts.versionLabel),
  }
}

function drawFooter(
  page: PDFPage,
  font: PDFFont,
  width: number,
  margin: number,
  footerText?: string | null,
) {
  const text = footerText || 'Documento gerado pelo SIGMAA'
  page.drawLine({
    start: { x: margin, y: margin + 18 },
    end: { x: width - margin, y: margin + 18 },
    thickness: 0.5,
    color: rgb(0.85, 0.85, 0.85),
  })
  const size = 8
  const textWidth = font.widthOfTextAtSize(text, size)
  page.drawText(text, {
    x: Math.max(margin, (width - textWidth) / 2),
    y: margin + 8,
    size,
    font,
    color: rgb(0.35, 0.35, 0.35),
  })
}
