import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import type { Payload } from 'payload'

function asTextFromRichText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const root = (value as any).root
  if (!root || !Array.isArray(root.children)) return ''
  const parts: string[] = []
  const walk = (node: any) => {
    if (!node) return
    if (typeof node.text === 'string') parts.push(node.text)
    if (Array.isArray(node.children)) node.children.forEach(walk)
  }
  root.children.forEach(walk)
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(test, size) <= maxWidth) line = test
    else {
      if (line) lines.push(line)
      // hard break very long words
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = ''
        for (const ch of word) {
          const t = chunk + ch
          if (font.widthOfTextAtSize(t, size) <= maxWidth) chunk = t
          else {
            if (chunk) lines.push(chunk)
            chunk = ch
          }
        }
        line = chunk
      } else {
        line = word
      }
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

function mulberry32(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), t | 1)
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(arr: T[], rand: () => number) {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export type ExamPdfOptions = {
  answerKey?: boolean
  shuffleSeed?: number
  versionLabel?: string
}

export async function buildExamPdf(payload: Payload, examId: string, opts: ExamPdfOptions = {}) {
  const exam = await payload.findByID({ collection: 'exams', id: examId, depth: 2, overrideAccess: true }) as any
  const institutionRes = await payload.find({ collection: 'institutions', limit: 1, depth: 1, overrideAccess: true })
  const institution = institutionRes.docs[0] as any

  const assessment = exam.assessment && typeof exam.assessment === 'object' ? exam.assessment : null
  const assignment = assessment?.teachingAssignment && typeof assessment.teachingAssignment === 'object'
    ? assessment.teachingAssignment
    : null
  const subject = assignment?.subject && typeof assignment.subject === 'object' ? assignment.subject : null
  const schoolClass = assignment?.schoolClass && typeof assignment.schoolClass === 'object' ? assignment.schoolClass : null
  const teacher = assignment?.teacher && typeof assignment.teacher === 'object' ? assignment.teacher : null

  const rand = typeof opts.shuffleSeed === 'number' ? mulberry32(opts.shuffleSeed) : null
  let items = Array.isArray(exam.questions) ? exam.questions : []
  if (rand) {
    items = shuffle(items, rand).map((item: any) => {
      const q = item?.question && typeof item.question === 'object' ? item.question : null
      if (q?.type === 'objective' && Array.isArray(q.options)) {
        return { ...item, question: { ...q, options: shuffle(q.options, rand) } }
      }
      return item
    })
  }

  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const primary = hexToRgb(institution?.primaryColor)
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

  const drawLine = (text: string, options?: { bold?: boolean; size?: number; color?: any; indent?: number; lineGap?: number }) => {
    const size = options?.size ?? 10
    const usedFont = options?.bold ? fontBold : font
    const indent = options?.indent ?? 0
    const maxWidth = width - pageMargin * 2 - indent
    const lines = wrapText(text, usedFont, size, maxWidth)
    for (const line of lines) {
      ensureSpace(size + 4)
      page.drawText(line, { x: pageMargin + indent, y, size, font: usedFont, color: options?.color ?? rgb(0.1, 0.1, 0.1) })
      y -= size + (options?.lineGap ?? 4)
    }
  }

  const drawHeaderCompact = () => {
    page.drawText(institution?.name || 'Instituição', { x: pageMargin, y, size: 10, font: fontBold, color: primary })
    y -= 14
  }

  // Header
  page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: rgb(0.98, 0.98, 0.99) })
  page.drawText(institution?.name || 'Instituição', { x: pageMargin, y: height - 36, size: 16, font: fontBold, color: primary })
  const sub = [institution?.acronym, institution?.documentHeader].filter(Boolean).join(' · ')
  if (sub) page.drawText(sub, { x: pageMargin, y: height - 52, size: 9, font, color: rgb(0.25, 0.25, 0.25) })
  const modeLabel = opts.answerKey ? 'GABARITO' : 'PROVA / ATIVIDADE'
  page.drawText(opts.versionLabel ? `${modeLabel} · VERSÃO ${opts.versionLabel}` : modeLabel, { x: pageMargin, y: height - 74, size: 11, font: fontBold, color: rgb(0.15,0.15,0.15) })
  y = height - 112

  const meta = [
    `Disciplina: ${subject?.name || '—'}`,
    `Turma: ${schoolClass?.name || '—'}`,
    `Professor(a): ${teacher?.name || '—'}`,
    `Data: ${assessment?.appliedOn ? new Date(assessment.appliedOn).toLocaleDateString('pt-BR') : '____/____/________'}`,
  ]
  drawLine(exam.title || 'Prova', { bold: true, size: 14, color: rgb(0.08,0.08,0.08), lineGap: 8 })
  for (const line of meta) drawLine(line, { size: 10, lineGap: 3 })
  if (!opts.answerKey) {
    drawLine('Aluno(a): ________________________________________________  Nº: ________', { size: 10, lineGap: 6 })
  }
  if (exam.instructions) {
    y -= 2
    drawLine('Instruções:', { bold: true, size: 10, lineGap: 3 })
    drawLine(String(exam.instructions), { size: 10, lineGap: 6 })
  }
  y -= 4
  page.drawLine({ start: { x: pageMargin, y: y + 2 }, end: { x: width - pageMargin, y: y + 2 }, thickness: 0.7, color: rgb(0.85,0.85,0.85) })
  y -= 10

  let n = 0
  for (const item of items) {
    const q = item?.question && typeof item.question === 'object' ? item.question : null
    if (!q) continue
    n += 1
    const points = typeof item.points === 'number' ? item.points : 1
    const statement = asTextFromRichText(q.statement) || '(Sem enunciado)'
    drawLine(`${n}) (${points.toLocaleString('pt-BR')} pt${points === 1 ? '' : 's'}) ${statement}`, { bold: true, size: 10, lineGap: 4 })

    if (q.type === 'objective') {
      const options = Array.isArray(q.options) ? q.options : []
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      options.forEach((opt: any, idx: number) => {
        const letter = letters[idx] || '?'
        const text = asTextFromRichText(opt?.text) || ''
        const isCorrect = Boolean(opt?.isCorrect)
        if (opts.answerKey) {
          drawLine(`${letter}) ${text}${isCorrect ? '  [CORRETA]' : ''}`, { size: 10, indent: 14, lineGap: 3, bold: isCorrect, color: isCorrect ? rgb(0.05,0.4,0.15) : rgb(0.12,0.12,0.12) })
        } else {
          drawLine(`(   ) ${letter}) ${text}`, { size: 10, indent: 14, lineGap: 3 })
        }
      })
      if (opts.answerKey && !options.some((o: any) => o?.isCorrect)) {
        drawLine('Sem gabarito marcado.', { size: 9, indent: 14, color: rgb(0.7,0.1,0.1), lineGap: 3 })
      }
    } else {
      if (opts.answerKey) {
        drawLine('Questão discursiva (correção manual).', { size: 10, indent: 14, color: rgb(0.25,0.25,0.25), lineGap: 4 })
      } else {
        const lines = Math.max(1, Math.min(30, Number(q.answerLines || 5)))
        for (let i = 0; i < lines; i++) {
          ensureSpace(16)
          page.drawLine({ start: { x: pageMargin + 14, y }, end: { x: width - pageMargin, y }, thickness: 0.5, color: rgb(0.75,0.75,0.75) })
          y -= 14
        }
      }
    }
    y -= 6
  }

  drawFooter(page, font, width, pageMargin, institution?.documentFooter)
  const bytes = await pdf.save()
  const suffix = opts.answerKey ? 'gabarito' : 'prova'
  const safeTitle = String(exam.title || 'prova').toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 50) || 'prova'
  const version = opts.versionLabel ? `-v${opts.versionLabel.toLowerCase()}` : ''
  return { bytes, filename: `${safeTitle}-${suffix}${version}.pdf` }
}

function drawFooter(page: PDFPage, font: PDFFont, width: number, margin: number, footerText?: string | null) {
  const text = footerText || 'Documento gerado pelo SIGMAA'
  page.drawLine({ start: { x: margin, y: margin + 18 }, end: { x: width - margin, y: margin + 18 }, thickness: 0.5, color: rgb(0.85,0.85,0.85) })
  const size = 8
  const textWidth = font.widthOfTextAtSize(text, size)
  page.drawText(text, { x: Math.max(margin, (width - textWidth) / 2), y: margin + 8, size, font, color: rgb(0.35,0.35,0.35) })
}
