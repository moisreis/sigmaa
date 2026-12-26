import { hexToRgb, wrapText, type RgbTuple } from '@@/domains/shared/kernel/text-kernel'

export { hexToRgb, wrapText, type RgbTuple }

export type ExamPdfOptions = {
  answerKey?: boolean
  shuffleSeed?: number
  versionLabel?: string
}

export type ExamQuestionItem = Record<string, any>

/**
 * @summary
 * Extracts plain text from a Lexical rich-text value.
 *
 * @param value - Rich-text document.
 * @returns Normalized plain text.
 *
 * @example
 * ```ts
 * asTextFromRichText({ root: { children: [{ text: 'Enunciado' }] } }) // 'Enunciado'
 * ```
 */
export function asTextFromRichText(value: unknown): string {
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

/**
 * @summary
 * Creates a deterministic pseudo-random generator from an integer seed.
 *
 * @param seed - Numeric seed.
 * @returns Generator producing values in `[0, 1)`.
 *
 * @example
 * ```ts
 * const rand = mulberry32(101)
 * ```
 */
export function mulberry32(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), t | 1)
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * @summary
 * Returns a shuffled copy of an array using a deterministic random source.
 *
 * @param arr - Source array.
 * @param rand - Random generator.
 * @returns Shuffled array.
 *
 * @example
 * ```ts
 * shuffle([1, 2, 3], mulberry32(1))
 * ```
 */
export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * @summary
 * Orders exam questions and objective options for a shuffled exam version.
 *
 * @param items - Exam question items.
 * @param shuffleSeed - Optional deterministic seed.
 * @returns Ordered question items.
 *
 * @example
 * ```ts
 * prepareExamItems(items, 101)
 * ```
 */
export function prepareExamItems(items: ExamQuestionItem[], shuffleSeed?: number): ExamQuestionItem[] {
  const rand = typeof shuffleSeed === 'number' ? mulberry32(shuffleSeed) : null
  if (!rand) return items

  return shuffle(items, rand).map((item) => {
    const q = item?.question && typeof item.question === 'object' ? item.question : null
    if (q?.type === 'objective' && Array.isArray(q.options)) {
      return { ...item, question: { ...q, options: shuffle(q.options, rand) } }
    }
    return item
  })
}

/**
 * @summary
 * Builds the PDF download filename for an exam or answer key.
 *
 * @param title - Exam title.
 * @param answerKey - Whether the document is an answer key.
 * @param versionLabel - Optional version label.
 * @returns Safe filename ending in `.pdf`.
 *
 * @example
 * ```ts
 * examPdfFilename('Prova 1', false, 'A') // 'prova-1-prova-va.pdf'
 * ```
 */
export function examPdfFilename(title: string, answerKey: boolean, versionLabel?: string): string {
  const suffix = answerKey ? 'gabarito' : 'prova'
  const safeTitle =
    String(title || 'prova')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50) || 'prova'
  const version = versionLabel ? `-v${versionLabel.toLowerCase()}` : ''
  return `${safeTitle}-${suffix}${version}.pdf`
}
