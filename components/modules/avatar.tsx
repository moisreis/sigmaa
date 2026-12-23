'use client'

import { useState } from 'react'
import { cva } from 'class-variance-authority'
import s from './avatar.module.scss'

const variants = cva(s.avatar, {
  variants: {
    size: {
      compact: s.avatar__compact,
      normal: s.avatar__normal,
      large: s.avatar__large,
      xlarge: s.avatar__xlarge,
    },
    shape: {
      square: null,
      circle: s.avatar__circle,
    },
    tone: {
      primary: s.avatar__tone_primary,
      secondary: s.avatar__tone_secondary,
      success: s.avatar__tone_success,
      alert: s.avatar__tone_alert,
      danger: s.avatar__tone_danger,
      neutral: s.avatar__tone_neutral,
    },
  },
  defaultVariants: {
    size: 'normal',
    shape: 'square',
  },
})

type AvatarTone = 'primary' | 'secondary' | 'success' | 'alert' | 'danger' | 'neutral'

type ImageSource = string | { src: string }

const PARTICLES = new Set(['da', 'das', 'de', 'di', 'do', 'dos', 'du', 'e'])

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const significant = words.filter((word, i) => i === 0 || !PARTICLES.has(word.toLowerCase()))
  if (significant.length === 0) return ''

  const first = Array.from(significant[0])
  const last = significant.length > 1 ? Array.from(significant[significant.length - 1]) : null
  const letters = last ? [first[0], last[0]] : first.slice(0, 2)

  return letters.join('').toLocaleUpperCase('pt-BR')
}

const AUTO_TONES: AvatarTone[] = ['primary', 'secondary', 'success', 'alert', 'danger']

function toneFromName(name: string): AvatarTone {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return AUTO_TONES[hash % AUTO_TONES.length]
}

interface AvatarProps {
  name: string
  src?: ImageSource | null
  size?: 'compact' | 'normal' | 'large' | 'xlarge'
  shape?: 'square' | 'circle'
  tone?: AvatarTone | 'auto'
  className?: string
}

export default function Avatar({ name, src, size, shape, tone = 'auto', className }: AvatarProps) {
  const url = typeof src === 'string' ? src : src?.src
  const [failedUrl, setFailedUrl] = useState<string>()
  const showImage = Boolean(url) && url !== failedUrl

  const resolvedTone = tone === 'auto' ? toneFromName(name) : tone

  return (
    <span
      role="img"
      aria-label={name}
      className={variants({ size, shape, tone: showImage ? null : resolvedTone, className })}
    >
      {showImage ? (
        <img
          className={s.avatar__image}
          src={url}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <span className={s.avatar__initials} aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
    </span>
  )
}
