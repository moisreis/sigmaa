import { useState } from 'react'

export type AvatarTone = 'primary' | 'secondary' | 'success' | 'alert' | 'danger' | 'neutral'
export type AvatarSize = 'compact' | 'normal' | 'large' | 'extra_large'
export type AvatarShape = 'square' | 'circle'
export type AvatarImageSource = string | { src: string }

export interface AvatarProps {
  name: string
  src?: AvatarImageSource | null
  size?: AvatarSize
  shape?: AvatarShape
  tone?: AvatarTone | 'auto'
  className?: string
}

const PARTICLES = new Set(['da', 'das', 'de', 'di', 'do', 'dos', 'du', 'e'])
const AUTO_TONES: AvatarTone[] = ['primary', 'secondary', 'success', 'alert', 'danger']

/**
 * @summary
 * Returns up to two uppercase initials from a person name.
 *
 * @param name - Full name to extract initials from.
 * @returns The computed initials.
 *
 * @example
 * ```ts
 * getInitials('Ana da Silva')
 * ```
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const significant = words.filter((word, i) => i === 0 || !PARTICLES.has(word.toLowerCase()))
  if (significant.length === 0) return ''

  const first = Array.from(significant[0])
  const last = significant.length > 1 ? Array.from(significant[significant.length - 1]) : null
  const letters = last ? [first[0], last[0]] : first.slice(0, 2)

  return letters.join('').toLocaleUpperCase('pt-BR')
}

function toneFromName(name: string): AvatarTone {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return AUTO_TONES[hash % AUTO_TONES.length]
}

function getAvatarUrl(src?: AvatarImageSource | null): string | undefined {
  if (typeof src === 'string') return src
  return src?.src
}

export function useAvatarDisplay(props: Pick<AvatarProps, 'name' | 'src' | 'tone'>) {
  const url = getAvatarUrl(props.src)
  const [failedUrl, setFailedUrl] = useState<string>()
  const showImage = Boolean(url) && url !== failedUrl
  const tone = props.tone === undefined ? 'auto' : props.tone
  const resolvedTone = tone === 'auto' ? toneFromName(props.name) : tone

  return {
    url,
    showImage,
    resolvedTone,
    initials: getInitials(props.name),
    markImageFailed: () => setFailedUrl(url),
  }
}
