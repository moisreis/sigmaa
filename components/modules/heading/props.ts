import type { ComponentPropsWithoutRef } from 'react'

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'
export type HeadingSize = 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body' | 'small' | 'caption'
export type HeadingWeight = 'light' | 'regular' | 'medium' | 'bold'
export type HeadingTone = 'heading' | 'body' | 'muted' | 'primary' | 'secondary'
export type HeadingAlign = 'start' | 'center' | 'end'
export type HeadingFont = 'heading' | 'body' | 'display'

export type HeadingVariantProps = {
  size?: HeadingSize
  weight?: HeadingWeight
  tone?: HeadingTone
  align?: HeadingAlign
  font?: HeadingFont
  truncate?: boolean | null
}

export type HeadingProps<T extends HeadingTag> = { as?: T; label: string } & HeadingVariantProps &
  Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'label' | keyof HeadingVariantProps>

export function resolveHeadingSize(tag: string, size?: HeadingSize): HeadingSize | undefined {
  return size ?? (/^h[1-6]$/.test(tag) ? (tag as HeadingSize) : undefined)
}
