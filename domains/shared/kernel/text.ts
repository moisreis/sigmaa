export type RgbTuple = [number, number, number]

export const DEFAULT_PRIMARY_COLOR: RgbTuple = [0.29, 0.18, 0.51]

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
 * hexToRgb('#4a2e82')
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
 * Converts a name into a safe filename slug.
 *
 * @param name - Name to normalize.
 * @returns Lowercase ASCII slug.
 *
 * @example
 * ```ts
 * safeName('João Silva') // 'joao-silva'
 * ```
 */
export function safeName(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'documento'
  )
}
