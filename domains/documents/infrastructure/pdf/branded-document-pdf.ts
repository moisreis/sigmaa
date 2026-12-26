import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { hexToRgb, wrapText } from '@@/domains/shared/kernel/text-kernel'

type RGB = ReturnType<typeof rgb>

export type DocumentBuilder = Awaited<ReturnType<typeof createBaseDoc>>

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

/**
 * @summary
 * Creates a branded PDF document builder for academic documents.
 *
 * @param title - Document title printed in the header.
 * @param institution - Institution branding record.
 * @returns Drawing helpers and `finish(filename)`.
 *
 * @example
 * ```ts
 * const doc = await createBaseDoc('BOLETIM ESCOLAR', institution)
 * ```
 */
export async function createBaseDoc(title: string, institution: Record<string, any> | null) {
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const [pr, pg, pb] = hexToRgb(institution?.primaryColor)
  const [sr, sg, sb] = hexToRgb(institution?.secondaryColor)
  const primary = rgb(pr, pg, pb)
  const secondary = rgb(sr, sg, sb)
  const pageMargin = 42
  let page = pdf.addPage()
  let { width, height } = page.getSize()
  let y = height - pageMargin

  const drawHeader = () => {
    page.drawRectangle({
      x: 0,
      y: height - 92,
      width,
      height: 92,
      color: rgb(0.985, 0.985, 0.99),
    })
    page.drawRectangle({ x: 0, y: height - 92, width, height: 4, color: secondary })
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
    page.drawText(title, {
      x: pageMargin,
      y: height - 74,
      size: 11,
      font: fontBold,
      color: rgb(0.15, 0.15, 0.15),
    })
    y = height - 112
  }

  const ensureSpace = (needed: number) => {
    if (y - needed < pageMargin + 40) {
      drawFooter(page, font, width, pageMargin, institution?.documentFooter)
      page = pdf.addPage()
      ;({ width, height } = page.getSize())
      y = height - pageMargin
      page.drawText(institution?.name || 'Instituição', {
        x: pageMargin,
        y,
        size: 10,
        font: fontBold,
        color: primary,
      })
      y -= 18
    }
  }

  const drawLine = (
    text: string,
    opts?: { bold?: boolean; size?: number; color?: RGB; indent?: number; lineGap?: number },
  ) => {
    const size = opts?.size ?? 10
    const usedFont = opts?.bold ? fontBold : font
    const indent = opts?.indent ?? 0
    const maxWidth = width - pageMargin * 2 - indent
    for (const line of wrapText(text, (value) => usedFont.widthOfTextAtSize(value, size), maxWidth)) {
      ensureSpace(size + 4)
      page.drawText(line, {
        x: pageMargin + indent,
        y,
        size,
        font: usedFont,
        color: opts?.color ?? rgb(0.1, 0.1, 0.1),
      })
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
      page.drawRectangle({
        x: pageMargin,
        y: rowY - 3,
        width: width - pageMargin * 2,
        height: lineHeight + 2,
        color: opts.fill,
      })
    }
    let x = pageMargin
    cols.forEach((col, i) => {
      const w = widths[i] || 60
      const usedFont = opts?.bold ? fontBold : font
      const lines = wrapText(col, (value) => usedFont.widthOfTextAtSize(value, size), w - 6)
      page.drawText(lines[0] || '', {
        x: x + 2,
        y: rowY,
        size,
        font: usedFont,
        color: rgb(0.1, 0.1, 0.1),
      })
      x += w
    })
    y -= lineHeight
  }

  drawHeader()
  return {
    pdf,
    font,
    fontBold,
    primary,
    secondary,
    pageMargin,
    getPage: () => page,
    getSize: () => ({ width, height }),
    getY: () => y,
    setY: (v: number) => {
      y = v
    },
    ensureSpace,
    drawLine,
    drawKeyValue,
    drawTableRow,
    drawFooter: () => drawFooter(page, font, width, pageMargin, institution?.documentFooter),
    finish: async (filename: string) => {
      drawFooter(page, font, width, pageMargin, institution?.documentFooter)
      return { bytes: await pdf.save(), filename }
    },
  }
}
