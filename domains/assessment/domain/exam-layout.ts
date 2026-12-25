export type RgbTuple = [number, number, number]

export const DEFAULT_PRIMARY_COLOR: RgbTuple = [0.29, 0.18, 0.51]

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
 * Wraps text into lines that fit a maximum width.
 *
 * @param text - Text to wrap.
 * @param measure - Function returning the rendered width of a string.
 * @param maxWidth - Available width.
 * @returns Lines of text.
 *
 * @example
 * ```ts
 * wrapText('hello world', (s) => s.length * 5, 30)
 * ```
 */
export function wrapText(
  text: string,
  measure: (value: string) => number,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (measure(test) <= maxWidth) line = test
    else {
      if (line) lines.push(line)
      // hard break very long words
      if (measure(word) > maxWidth) {
        let chunk = ''
        for (const ch of word) {
          const t = chunk + ch
          if (measure(t) <= maxWidth) chunk = t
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

/**
 * @summary
 * Parses a hex color into an RGB tuple.
 *
 * @param hex - Hex color string.
 * @returns Normalized RGB values.
 *
 * @example
 * ```ts
 * hexToRgb('#4a2e82') // [0.29, 0.18, 0.51]
 * ```
 */
export function hexToRgb(hex?: string | null): RgbTuple {
  const v = (hex || '').replace('#', '').trim()
  if (/^[0-9a-fA-F]{6}$/.test(v)) {
    const n = parseInt(v, 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  return DEFAULT_PRIMARY_COLOR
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
